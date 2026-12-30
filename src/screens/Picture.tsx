import styles from './Duel.module.css';

/** Do czasu importu zdjęć pole image zawiera emoji. */
export function Picture({ image }: { image: string }) {
  return (
    <div className={styles.picture}>
      {image.endsWith('.webp') ? (
        <img src={image} alt="Zdjęcie do odgadnięcia" />
      ) : (
        <span role="img" aria-label="Obrazek do odgadnięcia">
          {image}
        </span>
      )}
    </div>
  );
}
