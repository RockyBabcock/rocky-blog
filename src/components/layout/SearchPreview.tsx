import SaveArticleButton from '@components/post/SaveArticleButton';
import { useTranslation } from '@hooks/useTranslation';
import { formatLocalizedDate } from '@lib/date';
import type { SearchResult } from '@lib/pagefind';
import { isEntryCompleted, type ReadingHistoryEntry } from '@lib/reading-history';
import { matchingSections, parseHighlightedExcerpt, parseMetaList } from '@lib/search-helpers';
import { getLocaleLabel } from '@/i18n';

export function Excerpt({ text }: { text: string }) {
  let offset = 0;
  return parseHighlightedExcerpt(text).map((part) => {
    offset += part.text.length;
    return part.highlighted ? <mark key={offset}>{part.text}</mark> : <span key={offset}>{part.text}</span>;
  });
}

export function ResultDetails({ item }: { item: SearchResult }) {
  const { locale, t } = useTranslation();
  const { category, date, minutes, original, locale: version } = item.meta;
  return (
    <span className="finder-details">
      {category && <b>{category}</b>}
      {date && <time dateTime={date}>{formatLocalizedDate(date, locale)}</time>}
      {minutes && <span>{t('post.readingTime', { time: minutes })}</span>}
      {original && (
        <span>
          {original === version ? getLocaleLabel(original) : t('search.original', { lang: getLocaleLabel(original) })}
        </span>
      )}
    </span>
  );
}

interface Props {
  item: SearchResult;
  entry?: ReadingHistoryEntry;
  query: string;
  selectedTag: string | null;
  onTag: (tag: string) => void;
}

export function SearchPreview({ item, entry, query, selectedTag, onTag }: Props) {
  const { t, locale } = useTranslation();
  const { meta, url } = item;
  const sections = query ? matchingSections(url, item.sub_results) : [];
  const tags = parseMetaList(meta.tags);
  const resume = entry && !isEntryCompleted(entry) && entry.scrollY > 40;
  return (
    <div className="finder-preview" data-search-preview>
      {meta.plate && (
        <figure>
          <a href={url} aria-label={meta.title} tabIndex={-1}>
            <img src={meta.plate} alt="" decoding="async" />
          </a>
          <figcaption>
            <span aria-hidden="true" className="sunrise-mark" />
            <a href={meta.source} target="_blank" rel="noopener noreferrer">
              {meta.photographer} ↗
            </a>
          </figcaption>
        </figure>
      )}
      <a className="finder-headline" href={url}>
        {meta.title || url}
      </a>
      {tags.length > 0 && (
        <div className="finder-tags">
          {tags.map((tag) => (
            <button key={tag} type="button" aria-pressed={selectedTag === tag} onClick={() => onTag(tag)}>
              #{tag}
            </button>
          ))}
        </div>
      )}
      {(query && !sections.length) || !meta.description ? (
        <p>
          <Excerpt text={item.excerpt} />
        </p>
      ) : (
        <p>{meta.description}</p>
      )}
      <div className="finder-read">
        <a href={url}>{t('post.readMore')} ↗</a>
        {meta.slug && meta.locale && (
          <SaveArticleButton
            slug={meta.slug}
            locale={meta.locale}
            uiLocale={locale}
            title={meta.title}
            url={url}
            category={meta.category}
            description={meta.description}
            cover={meta.plate}
            publishedAt={meta.date}
            readingTime={meta.minutes ? t('post.readingTime', { time: meta.minutes }) : undefined}
          />
        )}
        {resume && (
          <a href={`${url}?resume=1`}>
            {t('history.continueReading')} · {entry.progress}%
          </a>
        )}
      </div>
      {sections.length > 0 && (
        <nav aria-label={t('search.sections')} className="finder-sections">
          <h3>
            {t('search.sections')} <i>{sections.length}</i>
          </h3>
          {sections.map((section, i) => (
            <a key={section.url} href={section.url} data-search-section="">
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <strong>{section.title}</strong>
              <span aria-hidden="true">↘</span>
              <p>
                <Excerpt text={section.excerpt} />
              </p>
            </a>
          ))}
        </nav>
      )}
    </div>
  );
}
