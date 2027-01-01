import CompactVoiceMessage from "./CompactVoiceMessage";
import { userSignUpData } from "@/redux/reducer/authSlice";
import {
  formatChatMessageTime,
  formatMessageDate,
  formatPriceAbbreviated,
  t,
} from "@/utils";
import { getMessagesApi } from "@/utils/api";
import { Fragment, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, ChevronUp } from "lucide-react";
import dynamic from "next/dynamic";
const SendMessage = dynamic(() => import("./SendMessage"), { ssr: false });
import GiveReview from "./GiveReview";
import { getNotification } from "@/redux/reducer/globalStateSlice";
import CustomImage from "@/components/Common/CustomImage";
import { cn } from "@/lib/utils";

// Skeleton component for chat messages
const ChatMessagesSkeleton = () => {
  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Skeleton for date separator */}

      {/* Received message skeletons */}
      <div className="flex flex-col gap-1 w-[65%] max-w-[80%]">
        <Skeleton className="h-16 w-full rounded-md" />
        <Skeleton className="h-3 w-[30%] rounded-md" />
      </div>

      {/* Sent message skeletons */}
      <div className="flex flex-col gap-1 w-[70%] max-w-[80%] self-end">
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-3 w-[30%] self-end rounded-md" />
      </div>

      {/* Image message skeleton */}
      <div className="flex flex-col gap-1 w-[50%] max-w-[80%]">
        <Skeleton className="h-32 w-full rounded-md" />
        <Skeleton className="h-3 w-[30%] rounded-md" />
      </div>

      {/* Audio message skeleton */}
      <div className="flex flex-col gap-1 w-[60%] max-w-[80%] self-end">
        <Skeleton className="h-12 w-full rounded-md" />
        <Skeleton className="h-3 w-[30%] self-end rounded-md" />
      </div>

      {/* Another message skeleton */}
      <div className="flex flex-col gap-1 w-[45%] max-w-[80%]">
        <Skeleton className="h-14 w-full rounded-md" />
        <Skeleton className="h-3 w-[30%] rounded-md" />
      </div>
      <div className="flex flex-col gap-1 w-[60%] max-w-[80%] self-end">
        <Skeleton className="h-12 w-full rounded-md" />
        <Skeleton className="h-3 w-[30%] self-end rounded-md" />
      </div>

      {/* Another message skeleton */}
      <div className="flex flex-col gap-1 w-[45%] max-w-[80%]">
        <Skeleton className="h-14 w-full rounded-md" />
        <Skeleton className="h-3 w-[30%] rounded-md" />
      </div>
    </div>
  );
};

const renderMessageContent = (message, isCurrentUser) => {
  const baseTextClass = isCurrentUser
    ? "text-white bg-primary p-2 rounded-md w-fit"
    : "text-black bg-border p-2 rounded-md w-fit";

  const audioStyles = isCurrentUser ? "border-primary" : "border-border";

  switch (message.message_type) {
    case "audio": return <CompactVoiceMessage src={message.audio} sent={isCurrentUser} />;

    case "file":
      return (
        <div className={`${baseTextClass}`}>
          <CustomImage
            src={message.file}
            alt="Chat Image"
            className="rounded-md w-auto h-auto max-h-[250px] max-w-[250px] object-contain"
            width={200}
            height={200}
          />
        </div>
      );

    case "file_and_text":
      return (
        <div className={`${baseTextClass} flex flex-col gap-2`}>
          <CustomImage
            src={message.file}
            alt="Chat Image"
            className="rounded-md w-auto h-auto max-h-[250px] max-w-[250px] object-contain"
            width={200}
            height={200}
          />
          <div className="border-white/20">{message.message}</div>
        </div>
      );

    default:
      return (
        <p
          className={`${baseTextClass} whitespace-pre-wrap ${
            isCurrentUser ? "self-end" : "self-start"
          }`}
        >
          {message?.message}
        </p>
      );
  }
};


/* CAHUBB_VOICE_PLAYER_V1 */

function CahubbVoicePlayer({ src, outgoing }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);

  const bars = [
    12, 18, 26, 32, 24, 15, 28, 34,
    20, 30, 16, 25, 35, 29, 18, 12,
    24, 32, 20, 35, 28, 16, 26, 12,
    20, 30, 24, 16, 28, 20, 12, 8
  ];

  const formatTime = (value) => {
    const seconds = Math.floor(
      Number.isFinite(value) ? value : 0
    );

    return `${Math.floor(seconds / 60)}:${String(
      seconds % 60
    ).padStart(2, "0")}`;
  };

  const progress = duration > 0
    ? Math.min(100, current / duration * 100)
    : 0;

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    document.querySelectorAll(
      "audio[data-cahubb-voice]"
    ).forEach((other) => {
      if (other !== audio) other.pause();
    });

    try {
      await audio.play();
    } catch (error) {
      console.error("Voice playback failed", error);
    }
  };

  const seek = (event) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;

    const time = Number(event.target.value);
    audio.currentTime = time;
    setCurrent(time);
  };

  return (
    <div
      dir="ltr"
      className={`flex items-center gap-3 rounded-2xl px-3 py-3 border ${
        outgoing
          ? "self-end bg-[#EAF3F5]"
          : "self-start bg-white"
      }`}
      style={{
        width: 290,
        maxWidth: "100%",
        color: "#53656C"
      }}
    >
      <audio
        ref={audioRef}
        src={src}
        data-cahubb-voice="true"
        preload="metadata"
        onLoadedMetadata={(e) =>
          setDuration(
            Number.isFinite(e.currentTarget.duration)
              ? e.currentTarget.duration : 0
          )
        }
        onDurationChange={(e) =>
          setDuration(
            Number.isFinite(e.currentTarget.duration)
              ? e.currentTarget.duration : 0
          )
        }
        onTimeUpdate={(e) =>
          setCurrent(e.currentTarget.currentTime)
        }
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrent(0);
          if (audioRef.current) {
            audioRef.current.currentTime = 0;
          }
        }}
      />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause voice message" : "Play voice message"}
        className="shrink-0 flex items-center justify-center"
        style={{ width: 34, height: 38 }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          {playing ? (
            <>
              <rect x="5" y="4" width="5" height="16" rx="1" />
              <rect x="14" y="4" width="5" height="16" rx="1" />
            </>
          ) : (
            <path d="M5 3L21 12L5 21Z" />
          )}
        </svg>
      </button>

      <div className="flex-1 min-w-0">
        <div
          className="relative flex items-center gap-[2px]"
          style={{ height: 38 }}
        >
          {bars.map((height, index) => (
            <span
              key={index}
              style={{
                height,
                flex: 1,
                minWidth: 2,
                borderRadius: 4,
                background:
                  index / bars.length * 100 < progress
                    ? "#1689E5"
                    : "#B9C4C8"
              }}
            />
          ))}

          <span
            className="absolute rounded-full pointer-events-none"
            style={{
              width: 12,
              height: 12,
              background: "#1689E5",
              left: `${progress}%`,
              top: "50%",
              transform: "translate(-50%, -50%)"
            }}
          />

          <input
            type="range"
            min="0"
            max={duration || 1}
            step="0.01"
            value={current}
            onChange={seek}
            disabled={!duration}
            aria-label="Voice message progress"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>

        <div className="text-xs mt-1">
          {formatTime(
            playing || current > 0
              ? current
              : duration
          )}
        </div>
      </div>
    </div>
  );
}

const ChatMessages = ({
  selectedChatDetails,
  isSelling,
  setSelectedChatDetails,
  setBuyer,
  chatId,
}) => {
  const notification = useSelector(getNotification);
  const [chatMessages, setChatMessages] = useState([]);
  const [currentMessagesPage, setCurrentMessagesPage] = useState(1);
  const [hasMoreChatMessages, setHasMoreChatMessages] = useState(false);
  const [isLoadPrevMesg, setIsLoadPrevMesg] = useState(false);
  const [IsLoading, setIsLoading] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const lastMessageDate = useRef(null);
  // CAHUBB_REVIEW_V15
  const user = useSelector(userSignUpData);
  const userId = user?.id;

  const buyerId = Number(selectedChatDetails?.buyer_id);
  const soldTo = Number(selectedChatDetails?.item?.sold_to);

  const isAskForReview =
    !isSelling &&
    Number(userId) > 0 &&
    buyerId > 0 &&
    soldTo > 0 &&
    Number(userId) === buyerId &&
    buyerId === soldTo &&
    Number(selectedChatDetails?.seller_id) !== buyerId &&
    selectedChatDetails?.item?.status === "sold out" &&
    !selectedChatDetails?.item?.review;

  useEffect(() => {
    setShowReviewDialog(false);
  }, [selectedChatDetails?.id]);

  useEffect(() => {
    if (!isAskForReview) setShowReviewDialog(false);
  }, [isAskForReview]);

  useEffect(() => {
    if (selectedChatDetails?.id) {
      fetchChatMessgaes(1);
    }
  }, [selectedChatDetails?.id]);

  useEffect(() => {
    if (
      notification?.type === "chat" &&
      Number(notification?.item_offer_id) === Number(chatId) &&
      (notification?.user_type === "Seller" ? !isSelling : isSelling)
    ) {
      const newMessage = {
        message_type: notification?.message_type_temp,
        message: notification?.message,
        sender_id: Number(notification?.sender_id),
        created_at: notification?.created_at,
        audio: notification?.audio,
        file: notification?.file,
        id: Number(notification?.id),
        item_offer_id: Number(notification?.item_offer_id),
        updated_at: notification?.updated_at,
      };

      setChatMessages((prev) => [...prev, newMessage]);
    }
  }, [notification]);

  const fetchChatMessgaes = async (page) => {
    try {
      page > 1 ? setIsLoadPrevMesg(true) : setIsLoading(true);
      const response = await getMessagesApi.chatMessages({
        item_offer_id: selectedChatDetails?.id,
        page,
      });
      if (response?.data?.error === false) {
        const currentPage = Number(response?.data?.data?.current_page);
        const lastPage = Number(response?.data?.data?.last_page);
        const hasMoreChatMessages = currentPage < lastPage;
        const chatMessages = (response?.data?.data?.data).reverse();
        setCurrentMessagesPage(currentPage);
        setHasMoreChatMessages(hasMoreChatMessages);
        page > 1
          ? setChatMessages((prev) => [...chatMessages, ...prev])
          : setChatMessages(chatMessages);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoadPrevMesg(false);
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="flex-1 overflow-y-auto bg-muted p-4 flex flex-col gap-2.5 relative">
        {IsLoading ? (
          <ChatMessagesSkeleton />
        ) : (
          <>
            {/* button to load previous messages */}
            {hasMoreChatMessages && !IsLoading && (
              <div className="absolute top-3 left-0 right-0 z-10 flex justify-center pb-2">
                <button
                  onClick={() => fetchChatMessgaes(currentMessagesPage + 1)}
                  disabled={isLoadPrevMesg}
                  className="text-primary text-sm font-medium px-3 py-1.5 bg-white/90 rounded-full shadow-md hover:bg-white flex items-center gap-1.5"
                >
                  {isLoadPrevMesg ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      {t("loading")}
                    </>
                  ) : (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      {t("loadPreviousMessages")}
                    </>
                  )}
                </button>
              </div>
            )}

            {/* offer price */}
            {!hasMoreChatMessages &&
              selectedChatDetails?.amount > 0 &&
              (() => {
                const isSeller = isSelling;
                const containerClasses = `flex flex-col gap-1 rounded-md p-2 w-fit ${
                  isSeller ? "bg-border" : "bg-primary text-white self-end"
                }`;
                const label = isSeller ? t("offer") : t("yourOffer");

                return (
                  <div className={containerClasses}>
                    <p className="text-sm">{label}</p>
                    <span className="text-xl font-medium">
                      {selectedChatDetails.formatted_amount}
                    </span>
                  </div>
                );
              })()}

            {/* chat messages */}
            {chatMessages &&
              chatMessages.length > 0 &&
              chatMessages.map((message) => {
                const messageDate = formatMessageDate(message.created_at);
                const showDateSeparator =
                  messageDate !== lastMessageDate.current;
                if (showDateSeparator) {
                  lastMessageDate.current = messageDate;
                }

                return (
                  <Fragment key={message?.id}>
                    {showDateSeparator && (
                      <p className="text-xs bg-[#f1f1f1] py-1 px-2 rounded-lg text-muted-foreground my-5 mx-auto">
                        {messageDate}
                      </p>
                    )}

                    {message.sender_id === userId ? (
                      <div
                        className={cn(
                          "flex flex-col gap-1 max-w-[80%] self-end",
                          message.message_type === "audio" && "w-full"
                        )}
                        key={message?.id}
                      >
                        {renderMessageContent(message, true)}
                        <p className="text-xs text-muted-foreground ltr:text-right rtl:text-left">
                          {formatChatMessageTime(message?.created_at)}
                        </p>
                      </div>
                    ) : (
                      <div
                        className={cn(
                          "flex flex-col gap-1 max-w-[80%]",
                          message.message_type === "audio" && "w-full"
                        )}
                        key={message?.id}
                      >
                        {renderMessageContent(message, false)}
                        <p className="text-xs text-muted-foreground ltr:text-left rtl:text-right">
                          {formatChatMessageTime(message?.created_at)}
                        </p>
                      </div>
                    )}
                  </Fragment>
                );
              })}
          </>
        )}
      </div>
      {isAskForReview && (
        <div className="border-t bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-primary">Rate Seller</p>
              <p className="text-sm text-muted-foreground">
                Share your experience with this seller.
              </p>
            </div>
            <button
              type="button"
              className="bg-primary text-white rounded-md px-4 py-2 text-sm font-medium"
              aria-expanded={showReviewDialog}
              onClick={() => setShowReviewDialog(v => !v)}
            >
              {showReviewDialog ? "Close Review" : "Write a Review"}
            </button>
          </div>
          {showReviewDialog && (
            <GiveReview
              key={`review-${selectedChatDetails?.id}`}
              itemId={selectedChatDetails?.item_id}
              setSelectedChatDetails={setSelectedChatDetails}
              setBuyer={setBuyer}
            />
          )}
        </div>
      )}
      <SendMessage
        key={`send-${selectedChatDetails?.id}`}
        selectedChatDetails={selectedChatDetails}
        setChatMessages={setChatMessages}
      />
    </>
  );
};

export default ChatMessages;
