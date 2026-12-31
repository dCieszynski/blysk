import { isPhoto, photoUrl } from '../data/categories';
import styles from './Duel.module.css';

export function Picture({ image }: { image: string }) {
  return (
    <div className={styles.picture}>
      {isPhoto(image) ? (
        // Nowy key usuwa poprzednie zdjęcie od razu, zanim wczyta się następne.
        <img key={image} src={photoUrl(image)} alt="Zdjęcie do odgadnięcia" />
      ) : (
        <span role="img" aria-label="Obrazek do odgadnięcia">
          {image}
        </span>
      )}
    </div>
  );
}
