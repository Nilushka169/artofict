import { useState } from 'react';
import { Image, ImageIcon } from 'lucide-react';
import { GALLERY_ITEMS } from '../../data/homeData';
import './GallerySection.css';

export default function GallerySection() {
  const [failedImages, setFailedImages] = useState({});

  const loopItems = [...GALLERY_ITEMS, ...GALLERY_ITEMS];

  return (
    <section id="gallery" className="section gallery-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Image size={14} />
            <span>Class Gallery</span>
          </div>
          <h2 className="section-title">mka;s iy úfYaI wjia:d</h2>
          <p className="section-subtitle">
            m%dfhda.sl úoHd.dr l%shdldrlïj, isg" idudkH fm&lt; <span className="hero__title-accent">(O/L)</span> wjika mqkÍlaIK iïuka;%K iy ;rÕ ;Hd. m%odfkda;aij olajd'
          </p>
        </div>
      </div>

      <div className="gallery-flow" aria-label="Class moments continuous gallery">
        <div className="gallery-flow__track">
          {loopItems.map((item, idx) => {
            const isMissing = failedImages[item.id];
            return (
              <article key={`${item.id}-${idx}`} className="gallery-flow__card">
                {!isMissing ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="gallery-flow__img"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                    }
                  />
                ) : (
                  <div className="gallery-flow__fallback">
                    <ImageIcon size={30} />
                    <code>public{item.image}</code>
                  </div>
                )}

                <div className="gallery-flow__overlay">
                  <div className="gallery-flow__content">
                    <span className="gallery-flow__tag">{item.tag}</span>
                    <h3 className="gallery-flow__title">{item.title}</h3>
                    <p className="gallery-flow__desc">{item.desc}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
