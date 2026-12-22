import { describe, expect, it } from 'vitest';
import { downloadActions, titleActions, withTitle } from './plugin-cards.ts';

const pages = [
	{ plugin: 'art', id: 'main', title: 'Art' },
	{ plugin: 'art', plugin_name: 'Postarr', id: 'pick', title: 'Choose poster', on_titles: ['movie' as const] }
];

describe('plugin actions on a title', () => {
	it('offers only pages that asked for this kind of title', () => {
		expect(titleActions(pages, 'movie', 12)).toEqual([{ plugin: 'Postarr', label: 'Choose poster', path: '/add-ons/art/pick?title_id=12&kind=movie' }]);
		expect(titleActions(pages, 'show', 12)).toEqual([]);
	});
	it('passes the title on to the page file, and nothing else', () => {
		expect(withTitle('/f/pick.html?theme=dark', new URLSearchParams('title_id=12&kind=show&x=1'))).toBe('/f/pick.html?theme=dark&title_id=12&kind=show');
		expect(withTitle('/f/pick.html', new URLSearchParams('title_id=12&kind=movie'))).toBe('/f/pick.html?title_id=12&kind=movie');
		for (const q of ['', 'title_id=0&kind=movie', 'title_id=1%26x&kind=movie', 'title_id=1&kind=album']) {
			expect(withTitle('/f/pick.html', new URLSearchParams(q))).toBe('/f/pick.html');
		}
	});
});

describe('plugin actions on a download', () => {
	it('offers only pages that asked, with the download in the address', () => {
		const asked = [...pages, { plugin: 'fix', id: 'tracks', title: 'Fix tracks', on_downloads: true }];
		expect(downloadActions(asked, 7)).toEqual([{ plugin: 'fix', label: 'Fix tracks', path: '/add-ons/fix/tracks?download_id=7' }]);
	});
	it('passes a plain download id on to the page file', () => {
		expect(withTitle('/f/fix.html?theme=dark', new URLSearchParams('download_id=7&x=1'))).toBe('/f/fix.html?theme=dark&download_id=7');
		for (const q of ['download_id=0', 'download_id=1%26x']) expect(withTitle('/f/fix.html', new URLSearchParams(q))).toBe('/f/fix.html');
	});
});

describe('menu wording', () => {
	it('uses menu_title on a download too', () => {
		const worded = [{ plugin: 'fix', id: 'tracks', title: 'Tracks', menu_title: 'Fix tracks', on_downloads: true }];
		expect(downloadActions(worded, 7).map((a) => a.label)).toEqual(['Fix tracks']);
	});
	it('uses menu_title in a title menu when the page has one', () => {
		const worded = [{ plugin: 'fix', id: 'tracks', title: 'Tracks', menu_title: 'Fix tracks', on_titles: ['movie' as const] }];
		expect(titleActions(worded, 'movie', 3).map((a) => a.label)).toEqual(['Fix tracks']);
	});
});
