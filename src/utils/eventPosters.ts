import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

const imageModules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/images/events/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true }
);

const monthNames = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

const datedNamePattern = /^([a-z]+)[-_\s]+(\d{1,2})[-_\s]+(\d{4})(?:[-_\s]+(.+))?$/i;

const toTitleCase = (slug: string) =>
  slug
    .replace(/\s*\(\d+\)$/, '')
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const parseEventName = (baseName: string) => {
  const nameMatch = baseName.match(datedNamePattern);
  const monthIndex = nameMatch ? monthNames.indexOf(nameMatch[1].toLowerCase()) : -1;
  const dayNumber = nameMatch ? Number(nameMatch[2]) : 0;

  if (!nameMatch || monthIndex === -1 || dayNumber < 1 || dayNumber > 31) {
    return { title: toTitleCase(baseName), dateLabel: '', monthShort: '', dayNumber: 0, sortKey: '' };
  }

  const yearNumber = Number(nameMatch[3]);
  const monthName = monthNames[monthIndex];
  const monthLabel = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  return {
    title: nameMatch[4] ? toTitleCase(nameMatch[4]) : 'Event',
    dateLabel: `${monthLabel} ${dayNumber}, ${yearNumber}`,
    monthShort: monthLabel.slice(0, 3),
    dayNumber,
    sortKey: `${yearNumber}${String(monthIndex + 1).padStart(2, '0')}${String(dayNumber).padStart(2, '0')}`,
  };
};

export const getTodaySortKey = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'America/Denver' }).replace(/-/g, '');

export const getEventEntries = async () => {
  const unsortedEntries = await Promise.all(
    Object.entries(imageModules).map(async ([filePath, imageModule]) => {
      const fileName = filePath.split('/').pop() ?? '';
      const baseName = fileName.replace(/\.[^.]+$/, '');
      const { title, dateLabel, monthShort, dayNumber, sortKey } = parseEventName(baseName);

      const imageMetadata = imageModule.default;
      const enlargedImage = await getImage({
        src: imageMetadata,
        width: Math.min(1080, imageMetadata.width),
      });

      return {
        title,
        dateLabel,
        monthShort,
        dayNumber,
        sortKey,
        imageMetadata,
        enlargedSrc: enlargedImage.src,
        altText: dateLabel ? `${title} event poster, ${dateLabel}` : `${title} event poster`,
      };
    })
  );

  return unsortedEntries.sort(
    (firstEntry, secondEntry) =>
      firstEntry.sortKey.localeCompare(secondEntry.sortKey) ||
      firstEntry.title.localeCompare(secondEntry.title)
  );
};