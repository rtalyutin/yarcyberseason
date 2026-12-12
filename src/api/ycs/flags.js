// The static registry and Mini App can read a build snapshot without initializing
// an HTTP client or including the private operation directory.
export const enabled = typeof __YCS_V1__ !== 'undefined' && __YCS_V1__;
export const initialArchive = typeof __YCS_ARCHIVE__ === 'undefined' ? null : __YCS_ARCHIVE__;
