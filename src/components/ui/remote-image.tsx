import Image, { type ImageProps } from 'next/image';

/** Next/Image for CDN assets; hosts not allow-listed for the optimiser (e.g. the local dev API) are served as-is. */
export function RemoteImage(props: Omit<ImageProps, 'unoptimized'>) {
  const src = typeof props.src === 'string' ? props.src : '';
  let optimise = false;
  try {
    const host = new URL(src).hostname;
    optimise = host === 'res.cloudinary.com' || host === 'api.reelpartner.ai';
  } catch {
    optimise = false;
  }
  // eslint-disable-next-line jsx-a11y/alt-text
  return <Image {...props} unoptimized={!optimise} />;
}
