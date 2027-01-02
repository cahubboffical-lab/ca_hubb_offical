"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { toast } from "sonner";

const SIZE = 320;
const OUTPUT = 512;

export default function ProfileImageCrop({
  file,
  onCancel,
  onSave,
}) {
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const dialogRef = useRef(null);
  const cancelRef = useRef(onCancel);

  const [image, setImage] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);

  cancelRef.current = onCancel;

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    let active = true;

    img.onload = () => {
      if (active) setImage(img);
    };

    img.onerror = () => {
      if (active) {
        toast.error("Unable to open this image.");
        cancelRef.current();
      }
    };

    img.src = url;

    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = oldOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  const dimensions = (level) => {
    if (!image) return { width: SIZE, height: SIZE };

    const scale = Math.max(
      SIZE / image.naturalWidth,
      SIZE / image.naturalHeight
    ) * level;

    return {
      width: image.naturalWidth * scale,
      height: image.naturalHeight * scale,
    };
  };

  const clamp = (position, level) => {
    const { width, height } = dimensions(level);
    const maxX = Math.max(0, (width - SIZE) / 2);
    const maxY = Math.max(0, (height - SIZE) / 2);

    return {
      x: Math.max(-maxX, Math.min(maxX, position.x)),
      y: Math.max(-maxY, Math.min(maxY, position.y)),
    };
  };

  const draw = (canvas, size) => {
    if (!image || !canvas) return;

    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    const ratio = size / SIZE;
    const { width, height } = dimensions(zoom);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      image,
      ((SIZE - width) / 2 + offset.x) * ratio,
      ((SIZE - height) / 2 + offset.y) * ratio,
      width * ratio,
      height * ratio
    );
  };

  useEffect(() => {
    draw(canvasRef.current, SIZE);
  }, [image, zoom, offset]);

  const changeZoom = (value) => {
    const next = Math.min(3, Math.max(1, Number(value)));
    setZoom(next);
    setOffset(previous => clamp(previous, next));
  };

  const pointerDown = (event) => {
    if (!image || saving || dragRef.current) return;

    event.currentTarget.setPointerCapture(event.pointerId);

    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      offset: { ...offset },
    };
  };

  const pointerMove = (event) => {
    const drag = dragRef.current;

    if (!drag || drag.id !== event.pointerId || saving) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = SIZE / rect.width;

    setOffset(
      clamp({
        x: drag.offset.x + (event.clientX - drag.x) * ratio,
        y: drag.offset.y + (event.clientY - drag.y) * ratio,
      }, zoom)
    );
  };

  const stopDrag = (event) => {
    if (dragRef.current?.id === event.pointerId) {
      dragRef.current = null;
    }
  };

  const handleKeys = (event) => {
    if (event.key === "Escape" && !saving) {
      event.preventDefault();
      onCancel();
      return;
    }

    if (event.key === "Tab") {
      const items = Array.from(
        dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), canvas[tabindex="0"]'
        )
      );

      if (!items.length) {
        event.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && (
        document.activeElement === first ||
        document.activeElement === dialogRef.current
      )) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const moveWithKeyboard = (event) => {
    if (!image || saving) return;

    const moves = {
      ArrowLeft: [-5, 0],
      ArrowRight: [5, 0],
      ArrowUp: [0, -5],
      ArrowDown: [0, 5],
    };

    const move = moves[event.key];
    if (!move) return;

    event.preventDefault();

    setOffset(previous => clamp({
      x: previous.x + move[0],
      y: previous.y + move[1],
    }, zoom));
  };

  const save = async () => {
    if (!image || saving) return;

    setSaving(true);

    try {
      const canvas = document.createElement("canvas");
      draw(canvas, OUTPUT);

      const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, "image/jpeg", 0.92);
      });

      if (!blob || blob.size > 5 * 1024 * 1024) {
        throw new Error("Invalid cropped image");
      }

      const cropped = new File(
        [blob],
        "profile-picture.jpg",
        { type: "image/jpeg" }
      );

      onSave(
        cropped,
        canvas.toDataURL("image/jpeg", 0.92)
      );
    } catch {
      toast.error("Unable to crop image. Please try again.");
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
      onKeyDown={handleKeys}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-crop-title"
        tabIndex={-1}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-5 shadow-xl outline-none"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="profile-crop-title"
            className="text-lg font-semibold text-[#002b40]"
          >
            Crop Profile Picture
          </h2>

          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            aria-label="Close crop"
          >
            <X size={22} />
          </button>
        </div>

        <p className="mb-4 text-sm text-slate-500">
          Drag your photo and adjust the zoom to fit the circle.
        </p>

        <div className="relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-lg bg-slate-200">
          <canvas
            ref={canvasRef}
            width={SIZE}
            height={SIZE}
            tabIndex={0}
            aria-label="Move image using drag or arrow keys"
            className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={pointerDown}
            onPointerMove={pointerMove}
            onPointerUp={stopDrag}
            onPointerCancel={stopDrag}
            onLostPointerCapture={stopDrag}
            onKeyDown={moveWithKeyboard}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-white"
            style={{
              boxShadow: "0 0 0 200px rgba(0,0,0,0.5)",
            }}
          />

          {!image && (
            <div className="absolute inset-0 flex items-center justify-center text-sm">
              Loading image...
            </div>
          )}
        </div>

        <div className="my-5 flex items-center gap-3">
          <ZoomOut size={20} />

          <input
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={zoom}
            disabled={!image || saving}
            onChange={event => changeZoom(event.target.value)}
            aria-label="Image zoom"
            className="min-w-0 flex-1 accent-[#002b40]"
          />

          <ZoomIn size={20} />

          <button
            type="button"
            aria-label="Reset crop"
            disabled={saving}
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
          >
            <RotateCcw size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="rounded-lg border px-4 py-3 text-sm"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!image || saving}
            onClick={save}
            className="rounded-lg bg-[#002b40] px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving ? "Cropping..." : "Crop & Save"}
          </button>
        </div>

        <p className="mt-3 text-center text-xs text-slate-500">
          Select Save Changes on your profile to upload the cropped photo.
        </p>
      </div>
    </div>,
    document.body
  );
}