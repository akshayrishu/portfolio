import React from 'react';
import { CrtBackground } from '../shaders/crt/CrtBackground';

export const Footer: React.FC = () => {
  return (
    <footer
      aria-label="Thank You For Watching"
      className="relative w-full min-h-[200px] h-[240px] sm:h-[380px] md:h-[480px] lg:h-[560px] 2xl:h-[680px] bg-[#000000] overflow-hidden"
    >
      <style>{`
        .crt-footer-frame,
        .crt-footer-frame .threeui-background.crt,
        .crt-footer-frame .threeui-background.crt canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
        .crt-footer-frame .threeui-background.crt {
          position: relative;
          overflow: hidden;
        }
      `}</style>
      <div className="crt-footer-frame w-full h-full">
        <CrtBackground
          variant="terminal"
          speed={0.65}
          typeSpeed={0.50}
          motion={0.65}
          hue={0}
          saturation={1.00}
          brightness={1.00}
          opacity={1.00}
        />
      </div>
    </footer>
  );
};

export default Footer;
