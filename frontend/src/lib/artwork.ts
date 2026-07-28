import coverGoddess from '../assets/artwork/cover-goddess.jpg';
import constantine from '../assets/artwork/constantine.jpg';
import celestialGlobe from '../assets/artwork/celestial-globe.jpg';
import studyHead from '../assets/artwork/study-head.jpg';
import type { CategoryName } from './categories';

export const CATEGORY_ARTWORK: Record<CategoryName, { image: typeof coverGoddess; alt: string }> = {
  'Classical & Modern Philosophy': {
    image: constantine,
    alt: 'Kepala marmer potret Kaisar Konstantinus I, ca. 325-370 M, koleksi The Met',
  },
  'Philosophy of Science': {
    image: celestialGlobe,
    alt: 'Globe langit dengan mekanisme jam, 1579, koleksi The Met',
  },
  'Psychological Opinion & Perspective': {
    image: studyHead,
    alt: 'Studi kepala perempuan, ca. 1780, koleksi The Met',
  },
};

export { coverGoddess };
