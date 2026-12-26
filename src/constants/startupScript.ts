declare const readStartupTemplate: () => string;

/**
 * Returns the default startup script embedded from the authoritative Markdown
 * asset by the Rollup build.
 */
export const startupScript = (): string => readStartupTemplate();
