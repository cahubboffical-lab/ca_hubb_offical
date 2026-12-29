"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Square, Send, MessageCircle, Bot, User, ShieldCheck, Loader2 } from "lucide-react";
import styles from "./ListingAssistant.module.css";

function ChatPhoto({ file }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!(file instanceof Blob)) return;

    const preview = URL.createObjectURL(file);
    setUrl(preview);

    return () => URL.revokeObjectURL(preview);
  }, [file]);

  if (!url) return null;

  return (
    <img
      src={url}
      alt={file.name || "Listing photo"}
      className={styles.sentPhoto}
    />
  );
}

export default function ListingAssistant({ mode, onManual, uploadedImages, setUploadedImages, otherImages, setOtherImages, onCreateDraft, listingSchema, messages, setMessages, onChangeCategory }) {
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("");
  const sending = useRef(false);
  const photoInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");

  const recorder = useRef(null);
  const stream = useRef(null);
  const timer = useRef(null);
  const active = useRef(true);

  useEffect(() => {
    active.current = true;

    return () => {
      active.current = false;
      clearTimeout(timer.current);

      if (recorder.current?.state === "recording") {
        recorder.current.onstop = null;
        recorder.current.stop();
      }

      stream.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const photos = [...uploadedImages, ...otherImages];

  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [sentPhotos, setSentPhotos] = useState(() => [...uploadedImages, ...otherImages]);

  const photosChanged =
    photos.length !== sentPhotos.length ||
    photos.some((file, index) => file !== sentPhotos[index]);

  useEffect(() => {
    const files = [...uploadedImages, ...otherImages];

    const previews = files
      .map((file, index) => ({ file, index }))
      .filter(({ file }) => !sentPhotos.includes(file))
      .map(({ file, index }) => ({
      index,
      name: file.name,
      url: file instanceof Blob
        ? URL.createObjectURL(file)
        : null
    }));

    setPhotoPreviews(previews);

    return () => {
      previews.forEach(photo => {
        if (photo.url) URL.revokeObjectURL(photo.url);
      });
    };
  }, [uploadedImages, otherImages, sentPhotos]);

  function updatePhotos(files) {
    setUploadedImages(files.slice(0, 1));
    setOtherImages(files.slice(1));
  }

  function addPhotos(event) {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";

    if (busy || recording) return;

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    const valid = selected.filter(file =>
      allowed.includes(file.type) &&
      file.size > 0 &&
      file.size <= 5 * 1024 * 1024
    );

    if (valid.length !== selected.length) {
      setError("Use JPG, PNG or WEBP images up to 5 MB each.");
      return;
    }

    const next = [...photos];

    valid.forEach(file => {
      const duplicate = next.some(existing =>
        existing.name === file.name &&
        existing.size === file.size &&
        existing.lastModified === file.lastModified
      );

      if (!duplicate) next.push(file);
    });

    if (next.length > 5) {
      setError("Select a maximum of 5 photos for this local test.");
      return;
    }

    setError("");
    updatePhotos(next);
  }

  function removePhoto(index) {
    if (busy || recording) return;
    updatePhotos(photos.filter((_, i) => i !== index));
  }

  function makeCover(index) {
    if (busy || recording) return;

    const selected = photos[index];

    updatePhotos([
      selected,
      ...photos.filter((_, i) => i !== index)
    ]);
  }

  async function createListingDraft() {

    // AI_REQUIRED_PHOTO_GUARD
    if (!uploadedImages?.length) {
      setError("Please attach at least one listing photo before continuing.");
      return;
    }

    if (busy || recording || !messages.length) return;

    setBusy(true);
    setError("");

    try {
      const conversation = messages
        .map(m => `${m.role}: ${m.text || ""}`)
        .join("\n")
        .slice(-18000);

      const instruction = `
Extract listing details from this conversation.
Return ONLY a valid JSON object:
{"name":"","description":"","price":"","fields":{},"min_salary":"","max_salary":""}
Category requirements: ${JSON.stringify(listingSchema)}
Generate title and description yourself from confirmed facts. Do not require user to write them.
Price must contain digits only.
Use only confirmed information.
Do not invent missing information.
Do not include private contact details in description.
Conversation:
${conversation}
`;

      const response = await listingAiFetch({
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({operation: "draft", message: instruction})
      });

      const data = await response.json();

      if (!response.ok || !data.text) {
        throw new Error(data.error || "Unable to prepare listing.");
      }

      const raw = data.text.trim();
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");

      if (start < 0 || end < start) {
        throw new Error("AI did not return valid listing details.");
      }

      const draft = JSON.parse(raw.slice(start, end + 1));

      if (
        typeof draft.name !== "string" ||
        typeof draft.description !== "string" ||
        !draft.name.trim() ||
        !draft.description.trim()
      ) {
        throw new Error("Please complete the listing details first.");
      }

      draft.price = String(draft.price || "")
        .replace(/,/g, "");

      if (draft.price && !/^\d+(\.\d+)?$/.test(draft.price)) {
        throw new Error("Please confirm the listing price.");
      }

      const missing = onCreateDraft(draft);
      if (missing) throw new Error(missing);

    } catch (e) {
      setError(e.message);
    } finally {
      if (active.current) setBusy(false);
    }
  }

  async function sendMessage(answer = input) {
    const originalInput = String(answer).trim();

    if (busy || recording || sending.current) return;
    if (!originalInput && !photosChanged) return;

    sending.current = true;
    const currentPhotos = [...photos];

    const newPhotos = currentPhotos.filter(
      file => !sentPhotos.includes(file)
    );

    const photoNote = photosChanged
      ? `The user updated their listing attachments. There are now ${currentPhotos.length} photos in the listing draft. Acknowledge the update naturally. The image contents have not been analyzed, so do not claim to identify them. Ask only one relevant missing question.`
      : "";

    const visibleText = originalInput ||
      (newPhotos.length
        ? ""
        : "Listing photos updated.");

    const userMessage = {
      role: "user",
      text: visibleText,
      photos: newPhotos,
      aiContext: photoNote
    };

    const history = [...messages, userMessage];

    setMessages(history);
    setInput("");
    setBusy(true);
    setError("");

    try {
      const response = await listingAiFetch({
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          operation: "conversation",
          schema: listingSchema,
          language: language || [...messages].reverse().find(m => m.role === "assistant" && m.language)?.language,
          latestInput: originalInput,
          hasPriorDetails: messages.some(m => m.role === "user" && m.text?.trim()),
          photoCount: currentPhotos.length,
          message: "Application category requirements: " + JSON.stringify(listingSchema) + "\n" + history
            .map(m => [
              `${m.role}: ${m.text || ""}`,
              m.aiContext || ""
            ].filter(Boolean).join("\n"))
            .join("\n")
            .slice(-18000)
        })
      });

      const data = await response.json();

      if (!response.ok || !data.text) {
        throw new Error(data.error || "AI unavailable.");
      }

      if (!active.current) return;

      setSentPhotos(currentPhotos);

      setMessages([
        ...history,
        {
          role: "assistant",
          text: data.text,
          language: data.language,
          suggestions: Array.isArray(data.suggestions) ? data.suggestions : []
        }
      ]);

    } catch (e) {
      if (!active.current) return;

      setError(e.message);
      setInput(originalInput);
      setMessages(messages);

    } finally {
      sending.current = false;
      if (active.current) setBusy(false);
    }
  }

  async function startRecording() {
    if (busy || recording) return;

    setError("");
    setBusy(true);

    try {
      if (!navigator.mediaDevices?.getUserMedia ||
          !window.MediaRecorder) {
        throw new Error("Microphone recording is not supported.");
      }

      const media = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      if (!active.current) {
        media.getTracks().forEach(t => t.stop());
        return;
      }

      stream.current = media;

      const rec = new MediaRecorder(media);
      recorder.current = rec;

      const chunks = [];

      rec.ondataavailable = event => {
        if (event.data.size) chunks.push(event.data);
      };

      rec.onstop = async () => {
        clearTimeout(timer.current);
        media.getTracks().forEach(t => t.stop());

        if (!active.current) return;

        setRecording(false);
        setBusy(true);

        try {
          const mime = rec.mimeType || "audio/webm";
          const extension = mime.includes("mp4")
            ? "mp4"
            : mime.includes("ogg") ? "ogg" : "webm";

          const audio = new Blob(chunks, { type: mime });
          const form = new FormData();

          form.append("audio", audio, `recording.${extension}`);

          const response = await listingAiFetch({
            method: "POST",
            body: form
          });

          const data = await response.json();

          if (!response.ok || !data.text) {
            throw new Error(data.error || "Transcription failed.");
          }

          setInput(prev => `${prev} ${data.text}`.trim());

        } catch (e) {
          setError(e.message);
        } finally {
          setBusy(false);
        }
      };

      rec.start();
      setRecording(true);

      timer.current = setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, 60000);

    } catch (e) {
      stream.current?.getTracks().forEach(t => t.stop());
      setError("Microphone unavailable: " + e.message);
    } finally {
      setBusy(false);
    }
  }

  function stopRecording() {
    if (recorder.current?.state === "recording") {
      recorder.current.stop();
    }
  }


  const isVoice = mode === "voice";
  const chatEnd = useRef(null);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }, [messages, busy]);

  return (
    <section className={styles.panel}>

      <div className={styles.header}>
        <div className={styles.headerIcon}>
          {isVoice ? <Mic size={25}/> : <MessageCircle size={25}/>}
        </div>

        <div className={styles.headerContent}>
          <span className={styles.eyebrow}>
            CA HUBB INTELLIGENCE
          </span>

          <h2>
            {isVoice ? "AI Voice Listing" : "AI Chat Listing"}
          </h2>

          <p>
            {isVoice
              ? "Speak naturally to prepare your listing."
              : "Create your listing through a simple conversation."}
          </p>
        </div>

        <div className={styles.online}>
          <span/> AI Assistant
        </div>
      </div>

      <div className={styles.languages}>
        <label htmlFor="ai-language">Language</label>
        <select id="ai-language" value={language} disabled={busy || recording} onChange={e => setLanguage(e.target.value)}>
          <option value="">Auto detect</option><option value="en">English</option><option value="roman">Roman Urdu</option><option value="ur">Urdu</option>
        </select>
        <button type="button" disabled={busy || recording} onClick={() => {if(window.confirm("Change category and reset conversation?")) onChangeCategory?.();}}>Change category</button>
        <button type="button" disabled={busy || recording} onClick={() => {if(window.confirm("Clear conversation?")) {setMessages([]); setInput(""); setError("");}}}>Clear chat</button>
      </div>

      <div className={styles.conversation}>

        <div className={styles.aiRow}>
          <div className={styles.avatar}><Bot size={19}/></div>

          <div className={styles.messageContent}>
            <span className={styles.messageLabel}>CA HUBB Assistant</span>

            <div className={styles.aiBubble}>
              Welcome to CA HUBB! What would you like to sell,
              rent or list today?
            </div>
          </div>
        </div>

        {messages.map((m, i) => (
          <div key={i}
            className={m.role === "user"
              ? styles.userRow : styles.aiRow}>

            <div className={styles.avatar}>
              {m.role === "user"
                ? <User size={18}/>
                : <Bot size={19}/>}
            </div>

            <div className={styles.messageContent}>
              <span className={styles.messageLabel}>
                {m.role === "user" ? "You" : "CA HUBB Assistant"}
              </span>

              <div dir="auto"
                className={m.role === "user"
                  ? styles.userBubble : styles.aiBubble}>
                {m.photos?.length > 0 && (
                  <div className={styles.sentPhotoGrid}>
                    {m.photos.map((file, index) => (
                      <ChatPhoto
                        key={`${file.name}-${index}`}
                        file={file}
                      />
                    ))}
                  </div>
                )}

                {m.text && (
                  <div dir="auto">{m.text}</div>
                )}

                {m.photos?.length > 0 && (
                  <span className={styles.sentPhotoCaption}>
                    {m.photos.length === 1
                      ? "1 photo attached"
                      : `${m.photos.length} photos attached`}
                  </span>
                )}
              </div>
            </div>
            {m.role === "assistant" && i === messages.length - 1 && m.suggestions?.length > 0 && (
              <div className={styles.suggestions} aria-label="Suggested answers">
                {m.suggestions.map((answer, index) => <button type="button" key={index} disabled={busy || recording} onClick={() => sendMessage(answer)}>{answer}</button>)}
              </div>
            )}
            {m.role === "assistant" && i === messages.length - 1 && <button type="button" className={styles.playReply} onClick={() => {if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {setError("Voice playback is not supported."); return;} const speech = new SpeechSynthesisUtterance(m.text); speech.lang = m.language === "en" ? "en-PK" : "ur-PK"; window.speechSynthesis.cancel(); window.speechSynthesis.speak(speech);}}>Listen</button>}
          </div>
        ))}

        {busy && (
          <div className={styles.processing} role="status">
            <Loader2 size={17}/>
            {isVoice ? "Processing your response..." : "Assistant is thinking..."}
          </div>
        )}

        <div ref={chatEnd}/>
      </div>

      {error && (
        <div className={styles.error} role="alert">{error}</div>
      )}

      <div className={styles.composer}>

        <input
          ref={photoInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={addPhotos}
        />

        <div className={styles.unifiedComposer}>

          {photoPreviews.length > 0 && (
            <div className={styles.unifiedPhotos}>
              {photoPreviews.map((photo, index) => (
                <div
                  key={`${photo.name}-${index}`}
                  className={styles.attachmentCard}>

                  {photo.url && (
                    <img src={photo.url} alt={photo.name}/>
                  )}

                  <button
                    type="button"
                    disabled={busy || recording}
                    className={styles.removeAttachment}
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => removePhoto(photo.index)}>
                    &times;
                  </button>

                  <button
                    type="button"
                    disabled={busy || recording || photo.index === 0}
                    className={styles.coverLabel}
                    onClick={() => makeCover(photo.index)}>
                    {photo.index === 0 ? "Cover photo" : "Make cover"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {(
            <textarea
              className={styles.unifiedInput}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  if (!busy && (input.trim() || photosChanged)) {
                    sendMessage();
                  }
                }
              }}
              placeholder="Type your answer..."
              aria-label="Your answer"
              rows={2}
              maxLength={3000}
            />
          )}

          <div className={styles.unifiedToolbar}>

            <button
              type="button"
              className={styles.attachmentIcon}
              disabled={busy || recording}
              onClick={() => photoInput.current?.click()}
              aria-label="Attach photos"
              title="Attach photos">

              <svg width="21" height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true">
                <path d="m21.4 11.6-8.8 8.8a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>
              </svg>
            </button>

            {photos.length > 0 && (
              <button
                type="button"
                className={styles.clearListingPhotos}
                disabled={busy || recording}
                onClick={() => {
                  if (window.confirm("Remove all listing photos?")) {
                    updatePhotos([]);
                  }
                }}>
                Clear photos
              </button>
            )}

            <span className={styles.attachmentCount}>
              {photoPreviews.length > 0
                ? `${photoPreviews.length} photo(s) ready to send`
                : "Attach photos"}
            </span>

            <button
              type="button"
              className={styles.unifiedSend}
              disabled={
                busy ||
                recording ||
                (!input.trim() && !photosChanged)
              }
              onClick={() => sendMessage()}
              aria-label="Send message">

              {busy
                ? <Loader2 size={19}/>
                : <Send size={19}/>}
            </button>

          </div>
        </div>

        {(
<div className={styles.voiceArea}>

            <button
              type="button"
              disabled={busy}
              onClick={recording ? stopRecording : startRecording}
              className={`${styles.micButton} ${
                recording ? styles.recording : ""
              }`}>
              {recording ? <Square size={28}/> : <Mic size={30}/>}
            </button>

            <strong>
              {recording ? "Recording..." : "Tap to speak"}
            </strong>

            <p>
              {recording
                ? "Tap again to stop recording."
                : "Describe your listing using your voice."}
            </p>


          </div>
        )}

                {messages.length >= 2 && (
          <button
            type="button"
            disabled={busy || recording || !uploadedImages?.length}
            onClick={createListingDraft}
            style={{
              width: "100%",
              padding: "13px 20px",
              background: "#293850",
              color: "#ffffff",
              borderRadius: "10px",
              fontWeight: 600,
              marginTop: "12px",
              opacity: busy || recording || !uploadedImages?.length ? 0.6 : 1
            }}
          >
            {busy ? "Preparing listing..." : "Review & Create Listing"}
          </button>
        )}

<div className={styles.footer}>
          <ShieldCheck size={16}/>
          AI-assisted preparation. Review your details before publishing.
        </div>
      </div>
    </section>
  );
}
async function listingAiFetch(options) {
  const { store } = await import("@/redux/store");
  const token = store.getState()?.UserSignup?.data?.token;
  if (!token) throw new Error("Please log in to use AI listing.");
  const headers = new Headers(options.headers);
  headers.set("Authorization", "Bearer " + token);
  return fetch("/api/listing-ai", { ...options, headers, redirect: "error" });
}
