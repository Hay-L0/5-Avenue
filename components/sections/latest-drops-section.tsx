
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";

const contentPreviews = [
  {
    number: "01",
    category: "Debates & conversations",
    title: "The conversations happening on campus.",
    description: "Opinions, perspectives and student voices.",
    type: "Long-form & short-form",
    background: "bg-[#FFD400]",
    foreground: "text-[#101010]",
  },
  {
    number: "02",
    category: "Games & challenges",
    title: "A little competition never hurt.",
    description: "Campus games, challenges and unexpected moments.",
    type: "Entertainment",
    background: "bg-[#101010]",
    foreground: "text-white",
  },
  {
    number: "03",
    category: "Behind the scenes",
    title: "There's more to the story.",
    description: "The people, preparation and moments behind our productions.",
    type: "Campus culture",
    background: "bg-[#F4F4F0]",
    foreground: "text-[#101010]",
  },
];

export function LatestDropsSection() {
  return (
    <section
      id="latest-drops"
      className="bg-[#101010] px-5 py-24 text-white sm:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-[1180px]">

        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD400]">
              The content desk / 003
            </span>

            <h2 className="mt-4 text-5xl font-black leading-[0.9] tracking-[-0.075em] sm:text-6xl">
              THE LATEST
              <br />
              FROM HERE.
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-white/50">
            Videos, conversations and moments worth sharing.
            This is where the latest 5th Avenue content will live.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {contentPreviews.map((item) => (
            <article
              key={item.number}
              className="group flex flex-col"
            >
              <div
                className={`relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-[1.25rem] p-6 ${item.background} ${item.foreground}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-55">
                    Preview / {item.number}
                  </span>

                  <span className="grid h-10 w-10 place-items-center rounded-full border border-current/20 transition-colors group-hover:bg-current group-hover:text-white">
                    <Play size={15} />
                  </span>
                </div>

                <div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em] opacity-55">
                    {item.category}
                  </span>

                  <h3 className="mt-3 max-w-[280px] text-2xl font-black leading-tight tracking-[-0.055em]">
                    {item.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-start justify-between gap-4 py-5">
                <p className="max-w-[260px] text-sm leading-6 text-white/55">
                  {item.description}
                </p>

                <span className="shrink-0 text-[9px] font-bold uppercase tracking-[0.13em] text-[#FFD400]">
                  {item.type}
                </span>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 border-t border-white/15 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-white/40">
            Actual uploads, thumbnails and video links will be managed through the future content dashboard.
          </p>
        </div>
      </div>
    </section>
  );
}
