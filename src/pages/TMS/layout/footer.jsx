// src\pages\TMS\layout\footer.jsx
import React, { useEffect, useState } from "react";

const messages = [
  "प्रशिक्षण प्रबंधन प्रणाली (TMS) पोर्टल में आपका स्वागत है।",
  '⚙️ तकनीकी समस्या होने पर कृपया होमपेज पर उपलब्ध "Complaint & Support" अनुभाग में अपनी शिकायत दर्ज करें।',
  "📖 पोर्टल के संचालन संबंधी किसी भी जानकारी के लिए कृपया Pragati Setu Resource Centre में उपलब्ध User Manuals देखें।",
  "🙏 आपके सहयोग के लिए धन्यवाद।",
  "Welcome to the TMS Portal.",
  "⚙️ In case of any technical issue, please register your grievance using the Complaint & Support section on the homepage.",
  "📖 For any guidance regarding the portal, please refer to the User Manuals available in the Pragati Setu Resource Centre.",
  "🙏 Thank you for your support.",
];

const Footer = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 18000);

    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="footer">
      <div className="marquee">
        <div key={index} className="marquee-content">
          {messages[index]}
        </div>
      </div>

      <style>{`
        /* Default - Desktop */
        .footer {
          width: 100%;
          box-sizing: border-box;
          background-color: #496D9C;
          color: white;
          padding: 8px 0;
          font-size: 16px;
          margin: 0;
          line-height: 1.5;
          overflow: hidden;
        }

        .marquee {
          width: 100%;
          overflow: hidden;
          position: relative;
          white-space: nowrap;
        }

        .marquee-content {
          display: inline-block;
          white-space: nowrap;
          font-weight: 500;
          animation: scrollText 18s linear;
          will-change: transform;
        }

        @keyframes scrollText {
          from {
            transform: translateX(100vw);
          }
          to {
            transform: translateX(-100%);
          }
        }

        /* Large Desktop - 1400px and above */
        @media (min-width: 1400px) {
          .footer {
            font-size: 17px;
            padding: 10px 0;
          }
        }

        /* Laptop - 1200px and below */
        @media (max-width: 1200px) {
          .footer {
            font-size: 15px;
            padding: 8px 0;
          }
        }

        /* Small Laptop - 1024px and below */
        @media (max-width: 1024px) {
          .footer {
            font-size: 14px;
            padding: 8px 0;
          }
        }

        /* Tablet - 900px and below */
        @media (max-width: 900px) {
          .footer {
            font-size: 13px;
            padding: 7px 0;
          }
        }

        /* Mobile - 600px and below */
        @media (max-width: 600px) {
          .footer {
            font-size: 12px;
            padding: 7px 0;
            line-height: 1.6;
          }

          .marquee-content {
            font-weight: 500;
          }
        }

        /* Small Mobile - 400px and below */
        @media (max-width: 400px) {
          .footer {
            font-size: 11px;
            padding: 6px 0;
            line-height: 1.6;
          }
        }

        /* Extra protection for very small screens */
        @media (max-width: 320px) {
          .footer {
            font-size: 10px;
          }
        }

        /* Accessibility */
        @media (prefers-reduced-motion: reduce) {
          .marquee-content {
            animation-duration: 30s;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
