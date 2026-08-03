import React, { useEffect, useRef } from 'react';

const row1Images = [
  "/marquee/hero-space-voyage-preview-eECLH3Yc.webp",
  "/marquee/hero-codenest-preview-Cgppc2qV.webp",
  "/marquee/hero-vex-ventures-preview-BczMFIiw.webp",
  "/marquee/hero-stellar-ai-v2-preview-DjvxjG3C.webp",
  "/marquee/hero-asme-preview-B_nGDnTP.webp",
  "/marquee/hero-transform-data-preview-Cx5OU29N.webp",
  "/marquee/hero-vitara-preview-Cjz2QYyU.webp",
  "/marquee/hero-terra-preview-BFjrCr7T.webp",
  "/marquee/hero-skyelite-preview-DHaZIgUv.webp",
  "/marquee/hero-aethera-preview-DknSlcTa.webp",
  "/marquee/hero-designpro-preview-D8c5_een.webp",
];

const row2Images = [
  "/marquee/hero-stellar-ai-preview-D3HL6bw1.webp",
  "/marquee/hero-xportfolio-preview-D4A8maiC.webp",
  "/marquee/hero-orbit-web3-preview-BXt4OttD.webp",
  "/marquee/hero-nexora-preview-cx5HmUgo.webp",
  "/marquee/hero-evr-ventures-preview-DZxeVFEX.webp",
  "/marquee/hero-planet-orbit-preview-DWAP8Z1P.webp",
  "/marquee/hero-new-era-preview-CocuDUm9.webp",
  "/marquee/hero-wealth-preview-B70idl_u.webp",
  "/marquee/hero-luminex-preview-CxOP7ce6.webp",
  "/marquee/hero-celestia-preview-0yO3jXO8.webp",
];

export const MarqueeSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  // Double the lists to ensure continuous overflow alignment (doubling is sufficient for performance and width coverage)
  const row1Doubled = [...row1Images, ...row1Images];
  const row2Doubled = [...row2Images, ...row2Images];

  useEffect(() => {
    let animationFrameId: number;

    const handleScroll = () => {
      if (!sectionRef.current || !row1Ref.current || !row2Ref.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const scrollTop = window.scrollY;
      const sectionTop = rect.top + scrollTop;
      const viewportHeight = window.innerHeight;

      // Check if section is currently visible in viewport to prevent off-screen work
      const isVisible = rect.top < viewportHeight && rect.bottom > 0;

      if (isVisible) {
        // Calculate offset: (window.scrollY - sectionTop + window.innerHeight) * 0.3
        const offset = (scrollTop - sectionTop + viewportHeight) * 0.3;

        // Apply transformations using translate3d for hardware acceleration
        row1Ref.current.style.transform = `translate3d(${offset - 200}px, 0px, 0px)`;
        row2Ref.current.style.transform = `translate3d(${- (offset - 200)}px, 0px, 0px)`;
      }
    };

    const onScroll = () => {
      animationFrameId = requestAnimationFrame(handleScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    // Run initial alignment
    handleScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-darkBg w-full overflow-hidden pt-24 sm:pt-32 md:pt-40 pb-10"
    >
      <div className="flex flex-col gap-3 w-full">
        {/* Row 1: First 11 images, moves RIGHT */}
        <div className="overflow-hidden w-full">
          <div
            ref={row1Ref}
            className="flex gap-3 transition-transform duration-75 ease-out"
            style={{ willChange: 'transform' }}
          >
            {row1Doubled.map((url, idx) => (
              <img
                key={`row1-${idx}`}
                src={url}
                alt="Marquee item"
                loading="lazy"
                width="420"
                height="270"
                decoding="async"
                className="flex-shrink-0 w-[280px] h-[180px] sm:w-[360px] sm:h-[230px] md:w-[420px] md:h-[270px] rounded-2xl object-cover bg-neutral-900"
              />
            ))}
          </div>
        </div>

        {/* Row 2: Remaining 10 images, moves LEFT */}
        <div className="overflow-hidden w-full">
          <div
            ref={row2Ref}
            className="flex gap-3 transition-transform duration-75 ease-out"
            style={{ willChange: 'transform' }}
          >
            {row2Doubled.map((url, idx) => (
              <img
                key={`row2-${idx}`}
                src={url}
                alt="Marquee item"
                loading="lazy"
                width="420"
                height="270"
                decoding="async"
                className="flex-shrink-0 w-[280px] h-[180px] sm:w-[360px] sm:h-[230px] md:w-[420px] md:h-[270px] rounded-2xl object-cover bg-neutral-900"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
export default MarqueeSection;
