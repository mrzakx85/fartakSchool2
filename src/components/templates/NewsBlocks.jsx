import { useEffect, useRef, useState } from "react";
import { panel } from "../Ui";

const STORY_MS = 5000;

export const isVideo = (url = "") =>
  /\.(mp4|webm|ogg|mov)$/i.test(url.split(/[?#]/)[0]);

export function Media({ src, className }) {
  return isVideo(src) ? (
    <video
      src={`${src}#t=0.1`}
      muted
      playsInline
      preload="metadata"
      className={className}
    />
  ) : (
    <img src={src} alt="" className={className} />
  );
}

// Native <dialog>: traps focus and closes on Escape
function Modal({ dialogRef, onClose, label, className, children }) {
  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [dialogRef]);

  return (
    <dialog
      ref={dialogRef}
      dir="rtl"
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className={`m-auto text-white backdrop:bg-black/80 ${className}`}
    >
      {children}
    </dialog>
  );
}

function StoryViewer({ stories, start, onClose }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(start);
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(true);
  const story = stories[index];
  const video = isVideo(story.image);

  const go = (i) => {
    if (i < 0) return;
    if (i >= stories.length) return ref.current.close();
    setProgress(0);
    setIndex(i);
  };

  // Images advance on a timer; videos advance when they end
  useEffect(() => {
    if (video) return;
    const began = Date.now();
    const timer = setInterval(() => {
      const done = (Date.now() - began) / STORY_MS;
      setProgress(Math.min(done, 1));
      if (done >= 1) {
        clearInterval(timer);
        go(index + 1);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [index, video]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") go(index + 1);
    if (e.key === "ArrowRight") go(index - 1);
  };

  return (
    <Modal
      dialogRef={ref}
      onClose={onClose}
      label="استوری"
      className="h-dvh max-h-none w-full max-w-md overflow-hidden bg-black md:h-[90vh] md:rounded-3xl"
    >
      <div className="relative h-full" onKeyDown={onKeyDown}>
        {video ? (
          <video
            key={story.id}
            src={story.image}
            autoPlay
            playsInline
            muted={muted}
            onTimeUpdate={(e) =>
              setProgress(e.target.currentTime / e.target.duration || 0)
            }
            onEnded={() => go(index + 1)}
            className="h-full w-full object-contain"
          />
        ) : (
          <img
            src={story.image}
            alt={story.title || ""}
            className="h-full w-full object-contain"
          />
        )}

        {/* Tap zones: right = previous, left = next */}
        <div className="absolute inset-0 grid grid-cols-2">
          <button aria-label="استوری قبلی" onClick={() => go(index - 1)} />
          <button aria-label="استوری بعدی" onClick={() => go(index + 1)} />
        </div>

        <div className="absolute inset-x-0 top-0 space-y-2 bg-gradient-to-b from-black/70 to-transparent p-3">
          <div className="flex gap-1">
            {stories.map((s, i) => (
              <div
                key={s.id}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
              >
                <div
                  className="h-full bg-white"
                  style={{
                    width: `${i < index ? 100 : i === index ? progress * 100 : 0}%`,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between">
            <button
              aria-label="بستن"
              onClick={() => ref.current.close()}
              className="h-11 w-11 cursor-pointer text-3xl"
            >
              ×
            </button>
            {video && (
              <button
                onClick={() => setMuted(!muted)}
                className="cursor-pointer px-3 font-bold"
              >
                {muted ? "پخش صدا" : "قطع صدا"}
              </button>
            )}
          </div>
        </div>

        {story.title && (
          <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/60 p-4 text-center">
            {story.title}
          </p>
        )}
      </div>
    </Modal>
  );
}

function CardModal({ item, onClose }) {
  const ref = useRef(null);
  return (
    <Modal
      dialogRef={ref}
      onClose={onClose}
      label={item.title}
      className="max-h-[90dvh] w-[92%] max-w-2xl overflow-y-auto rounded-3xl border-2 border-[#384197] bg-[#192167]"
    >
      {item.image && (
        <img src={item.image} alt="" className="max-h-80 w-full object-cover" />
      )}
      <div className="space-y-4 p-6 md:p-8">
        <h2 className="text-2xl font-bold text-[#FFCC00]">{item.title}</h2>
        <p className="whitespace-pre-line leading-9">{item.body}</p>
        <button
          onClick={() => ref.current.close()}
          className="cursor-pointer rounded-xl bg-[#EB5B00] px-8 py-3 font-bold"
        >
          بستن
        </button>
      </div>
    </Modal>
  );
}

// News shown per page, newest first
const LIMITS = {
  home: { story: 8, featured: 5, card: 3 },
  news: { story: 10, featured: 5, card: 5 },
};

export default function NewsBlocks({ news, home = false }) {
  const [storyIndex, setStoryIndex] = useState(null);
  const [card, setCard] = useState(null);

  const limits = home ? LIMITS.home : LIMITS.news;
  const pick = (type) => news.filter((n) => n.type === type);
  const stories = pick("story")
    .filter((s) => s.image)
    .slice(0, limits.story);
  const cards = pick("card").slice(0, limits.card);
  const featured = pick("featured").slice(0, limits.featured);

  return (
    <div className="space-y-8">
      {stories.length > 0 && (
        <ul className="flex gap-4 overflow-x-auto pb-2">
          {stories.map((s, i) => (
            <li key={s.id} className="shrink-0">
              <button
                onClick={() => setStoryIndex(i)}
                aria-label={s.title || `استوری ${i + 1}`}
                className="block h-24 w-24 cursor-pointer overflow-hidden rounded-full border-4 border-[#EB5B00] bg-[#192167]"
              >
                <Media src={s.image} className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Cards: clickable, open a popup */}
      {cards.length > 0 && (
        <ul
          className={`grid gap-5 md:grid-cols-3 ${home ? "md:grid-rows-2" : ""}`}
        >
          {cards.map((c, i) => {
            const large = home && i === 0;
            return (
              <li
                key={c.id}
                className={large ? "md:col-span-2 md:row-span-2" : ""}
              >
                <button
                  onClick={() => setCard(c)}
                  aria-haspopup="dialog"
                  className={`${panel} flex h-full w-full cursor-pointer items-end border-2 border-transparent p-6 text-start hover:border-[#FFCC00] focus-visible:border-[#FFCC00] ${large ? "min-h-80" : "min-h-40"}`}
                >
                  <span
                    className={`font-bold ${large ? "text-2xl md:text-3xl" : "text-xl"}`}
                  >
                    {c.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Featured: text only, not clickable */}
      {featured.length > 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {featured.map((f) => (
            <p
              key={f.id}
              className="flex min-h-16 items-center justify-center rounded-xl border-2 border-[#384197] p-3 text-center font-bold"
            >
              {f.title}
            </p>
          ))}
        </div>
      )}

      {storyIndex !== null && (
        <StoryViewer
          stories={stories}
          start={storyIndex}
          onClose={() => setStoryIndex(null)}
        />
      )}
      {card && <CardModal item={card} onClose={() => setCard(null)} />}
    </div>
  );
}
