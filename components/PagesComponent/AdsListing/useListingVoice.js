'use client';
import {useRef,useEffect,useState} from 'react';

export function useListingVoice({busy,setBusy,setError,setInput,voiceLanguage="",sendAudio=listingAiFetch}){
  const [recording,setRecording]=useState(false);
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
          form.append("voiceLanguage", voiceLanguage || "auto");

          const response = await sendAudio({
            method: "POST",
            body: form
          });

          const data = await response.json();

          if (!response.ok || !data.text) {
            throw new Error(data.error || "Transcription failed.");
          }

          if(active.current) setInput(prev => `${prev} ${data.text}`.trim());

        } catch (e) {
          setError(e.message);
        } finally {
          setBusy(false);
        }
      };

      rec.onerror=()=>{
        clearTimeout(timer.current);
        rec.onstop=null;
        media.getTracks().forEach(t=>t.stop());
        setRecording(false);
        setError("Recording interrupted. Please try again.");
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


  return {recording,startRecording,stopRecording};
}
export async function listingAiFetch(options) {
  const { store } = await import("@/redux/store");
  const token = store.getState()?.UserSignup?.data?.token;
  if (!token) throw new Error("Please log in to use AI listing.");
  const headers = new Headers(options.headers);
  headers.set("Authorization", "Bearer " + token);
  return fetch("/api/listing-ai", { ...options, headers, redirect: "error" });
}
