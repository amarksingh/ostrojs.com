// Shared by the build (index creation) and the browser (index loading).
export const SEARCH_OPTIONS = {
    fields: ['page', 'section', 'text'],
    storeFields: ['topic', 'page', 'section', 'slug', 'hash'],
    searchOptions: { boost: { page: 3, section: 2 }, prefix: true, fuzzy: 0.2, combineWith: 'AND' },
};
