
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
    playStyle: "bg-[#101010] text-[#FFD400]",
    visual: "bg-[#101010]/[0.06]",
  },
  {
    number: "02",
    category: "Games & challenges",
    title: "A little competition never hurt.",
    description: "Campus games, challenges and unexpected moments.",
    type: "Entertainment",
    background: "bg-[#101010]",
    foreground: "text-white",
    playStyle: "bg-[#FFD400] text-[#101010]",
    visual: "bg-white/[0.06]",
  },
  {
    number: "03",
    category: "Behind the scenes",
    title: "There's more to the story.",
    description: "The people, preparation and moments behind our productions.",
    type: "Campus culture",
    background: "bg-[#F4F4F0]",
    foreground: "text-[#101010]",
    playStyle: "bg-[#101010] text-[#FFD400]",
    visual: "bg-[#101010]/[0.06]",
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
              className="group min-w-0 transition-transform duration-500 ease-out hover:-translate-y-2"
            >
              <div
                className={`relative isolate flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-[1.25rem] border border-white/10 p-6 transition-[box-shadow,border-color] duration-500 group-hover:border-[#FFD400]/60 group-hover:shadow-[0_20px_55px_rgba(0,0,0,0.3)] ${item.background} ${item.foreground}`}
              >
                {/* Decorative background elements */}
                <div
                  className={`pointer-events-none absolute -right-16 -top-16 -z-10 h-52 w-52 rounded-full transition-transform duration-700 ease-out group-hover:scale-125 ${item.visual}`}
                />

                <div className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-56 w-56 rounded-full border border-current/10 transition-transform duration-700 ease-out group-hover:translate-x-8 group-hover:-translate-y-5" />

                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-55 transition-opacity duration-300 group-hover:opacity-100">
                    Preview / {item.number}
                  </span>

                  {/* Decorative play indicator — not a functional play button yet */}
                  <span
                    aria-hidden="true"
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full shadow-sm transition-all duration-300 ease-out group-hover:rotate-[-8deg] group-hover:scale-110 ${item.playStyle}`}
                  >
                    <Play
                      size={15}
                      fill="currentColor"
                      className="translate-x-[1px]"
                    />
                  </span>
                </div>

                <div className="relative">
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em] opacity-55 transition-opacity duration-300 group-hover:opacity-90">
                    {item.category}
                  </span>

                  <h3 className="mt-3 max-w-[280px] text-2xl font-black leading-tight tracking-[-0.055em] transition-transform duration-500 ease-out group-hover:translate-x-1">
                    {item.title}
                  </h3>

                  <div className="mt-4 h-[2px] w-8 bg-current/30 transition-all duration-500 ease-out group-hover:w-16 group-hover:bg-[#FFD400]" />
                </div>
              </div>

              <div className="flex items-start justify-between gap-4 py-5">
                <p className="max-w-[260px] text-sm leading-6 text-white/55 transition-colors duration-300 group-hover:text-white/80">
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
            Actual uploads, thumbnails and video links will be managed through
            the future content dashboard.
          </p>
        </div>
      </div>
    </section>
  );
}
