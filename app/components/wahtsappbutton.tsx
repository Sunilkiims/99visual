'use client';

import { useState, useEffect } from 'react';
import "./wahtsappbutton.css";

interface WhatsAppButtonProps {
  /** Service the visitor is reading about; pre-fills the chat message. */
  service?: string;
  /** Lifts the button above the sticky quote bar that service pages show on phones. */
  aboveStickyBar?: boolean;
}

export default function WhatsAppButton({ service, aboveStickyBar = false }: WhatsAppButtonProps) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Fade in after 1.5s so it doesn't distract on initial load
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(t);
  }, []);

  const phoneNumber = '919205737431'; // ← replace with your WhatsApp number (no + sign)
  const message = encodeURIComponent(
    service
      ? `Hi! I'd like to know more about your ${service} service.`
      : "Hi! I'd like to know more about your services."
  );
  const waLink = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <>

      <div className={`wa-btn-wrap${visible ? ' wa-btn-wrap--visible' : ''}${aboveStickyBar ? ' wa-btn-wrap--raised' : ''}`}>

        {/* Tooltip */}
        <div className={`wa-tooltip${hovered ? ' wa-tooltip--show' : ''}`}>
          Chat with us on WhatsApp
        </div>

        {/* Button */}
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="wa-btn"
          aria-label="Chat on WhatsApp"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* WhatsApp SVG icon */}
          <svg className="wa-btn__icon" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            <path d="M16.003 3C9.376 3 4 8.373 4 15c0 2.388.67 4.617 1.832 6.514L4 29l7.699-1.807A12.94 12.94 0 0 0 16.003 28C22.63 28 28 22.627 28 16S22.63 3 16.003 3zm0 2C21.534 5 26 9.467 26 15c0 5.532-4.466 10-9.997 10a10.94 10.94 0 0 1-5.63-1.555l-.393-.24-4.572 1.073 1.103-4.452-.26-.406A9.954 9.954 0 0 1 5 15C5 9.467 9.471 5 16.003 5zm-3.49 5.004c-.23 0-.604.086-.921.43-.317.344-1.21 1.181-1.21 2.88 0 1.697 1.238 3.337 1.41 3.567.172.23 2.401 3.812 5.912 5.196 2.929 1.152 3.514.923 4.147.866.633-.057 2.043-.836 2.331-1.642.289-.807.289-1.497.202-1.642-.086-.144-.316-.23-.662-.403-.345-.172-2.043-1.008-2.36-1.123-.317-.115-.548-.173-.778.172-.23.345-.892 1.123-1.094 1.354-.201.23-.403.259-.748.086-.345-.172-1.456-.537-2.773-1.713-1.025-.915-1.717-2.044-1.919-2.389-.201-.345-.022-.532.151-.703.155-.155.345-.403.518-.604.172-.2.23-.344.345-.574.115-.23.057-.432-.029-.604-.086-.172-.757-1.872-1.06-2.56-.273-.636-.554-.645-.778-.653l-.663-.01z"/>
          </svg>

          {/* Orange notification dot */}
          <span className="wa-btn__dot" aria-hidden />
        </a>
      </div>
    </>
  );
}