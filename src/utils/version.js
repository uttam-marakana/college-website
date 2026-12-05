// True when the deployed version differs from the one this page was built with.
export function isNewerBuild(current, latest) {
  return Boolean(latest) && Boolean(current) && latest !== current && current !== 'development';
}
