import type { GalleryPhoto } from '../data/storyData';

interface GalleryOverlayProps {
  photos: GalleryPhoto[];
}

/**
 * Pure unobstructed vertical scroll track synced 1-to-1 with the 5 floating 3D art frames.
 * Zero caption pills or text — tap any 3D frame directly to view full size.
 */
export function GalleryOverlay({ photos }: GalleryOverlayProps) {
  return (
    <section
      id="stage-gallery"
      className="pointer-events-none relative w-full pb-16 pt-12"
      aria-label="Photo gallery"
    >
      <div className="flex flex-col">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="h-[54svh] w-full sm:h-[58svh]"
            aria-hidden="true"
          />
        ))}
      </div>
    </section>
  );
}
