type PlaceholderPageProps = {
  title: string;
  line: string;
};

export function PlaceholderPage({ title, line }: PlaceholderPageProps) {
  return (
    <section className="mx-auto w-full max-w-[1120px]">
      <h1 className="font-display text-[40px] leading-[44px] text-plum md:text-[64px] md:leading-[68px]">
        {title}
      </h1>
      <p className="mt-4 max-w-[640px] text-base leading-6 text-ink">{line}</p>
    </section>
  );
}
