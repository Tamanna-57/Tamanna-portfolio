// The journey as postage stamps, one for each stop on the street. A stamp is postmarked when she
// reaches its stop, and clicking one takes her there. Drawn here in the street's own colours.
import { STOPS } from './street.js';

const K = '#6E675C', D = '#A98F63', W = '#FFFDF3';
const ART = {
  school: ['#C9D6DC', `<path d="M5 20 16 13l11 7v12H5z" fill="#F2D58F"/><path d="M4 21 16 13l12 8" fill="none" stroke="${D}" stroke-width="1.6"/><path d="M13.5 32v-6h5v6z" fill="${D}"/><path d="M8 23h3v3H8zM21 23h3v3h-3z" fill="${W}"/><path d="M16 13V6" stroke="${K}"/><path d="M16 6h6l-1.6 2L22 10h-6z" fill="#D9785F"/>`],
  bennett: ['#F2E3B6', `<path d="M4 17 16 9l12 8z" fill="#D8BD84"/><path d="M5 18h22v2.4H5zM4 30h24v2.6H4z" fill="${D}"/><path d="M7 20.4h2.6V30H7zM12.3 20.4h2.6V30h-2.6zM17.3 20.4h2.6V30h-2.6zM22.5 20.4H25V30h-2.5z" fill="${W}"/><circle cx="16" cy="14" r="1.7" fill="${W}"/>`],
  acm: ['#CBD5BE', `<path d="M16 9 6.5 20 16 31l9.500-11zM16 9v22M6.500 20h19" fill="none" stroke="${K}" stroke-width="1.200"/><g fill="#F3B44A"><circle cx="16" cy="20" r="3.400"/></g><g fill="${W}" stroke="${K}" stroke-width="1.200"><circle cx="16" cy="9" r="2.400"/><circle cx="6.500" cy="20" r="2.400"/><circle cx="25.500" cy="20" r="2.400"/><circle cx="16" cy="31" r="2.400"/></g>`],
  uphoria: ['#E9CFC5', `<path d="M8 6 3.500 28h9zM24 6l4.500 22h-9z" fill="#F9E3A6" opacity=".85"/><path d="M4 28h24v4.500H4z" fill="${K}"/><path d="M3.500 6h25" stroke="${K}" stroke-width="1.600"/><path d="M13.500 14.500h5v4.800a2.500 2.500 0 0 1-5 0z" fill="#D9785F"/><path d="M16 21.500V28" stroke="${K}" stroke-width="1.400"/>`],
  summit: ['#5F6F78', `<path d="M-2 40c4-13 32-13 36 0z" fill="#9DB48A"/><g transform="rotate(-28 16 17)"><path d="M13 13.500h6v7h-6z" fill="${W}"/><path d="M4 14.500h7.500v5H4zM20.500 14.500H28v5h-7.500z" fill="#F3B44A"/><path d="M11.500 17h9" stroke="${W}"/></g><g fill="${W}"><circle cx="6" cy="8" r=".8"/><circle cx="25" cy="7" r=".9"/><circle cx="27" cy="25" r=".7"/></g>`],
  lehar: ['#EFE1C2', `<g fill="none" stroke="#8D949A" stroke-width="1.700"><circle cx="15" cy="20" r="9.500"/><circle cx="15" cy="20" r="7"/><circle cx="15" cy="20" r="4.500"/><path d="M24.500 20c0 7-1 10 4 11"/></g><path d="M13.700 9.500h2.600v6h-2.600zM13.700 24.500h2.600v6h-2.600z" fill="#D9785F"/>`],
  hack: ['#F3B44A', `<path d="M10 10h12v7a6 6 0 0 1-12 0z" fill="${W}"/><path d="M10 12H6.500c0 4 1.500 6 4.200 6M22 12h3.500c0 4-1.500 6-4.200 6" fill="none" stroke="${W}" stroke-width="1.600"/><path d="M15 22.500h2V27h-2z" fill="${W}"/><path d="M11 27h10v3.500H11z" fill="${K}"/><path d="M14.200 14.200c.3-1.500 3.600-1.400 3.400.4-.1 1.300-2.600 1.700-3.400 3.400h3.600" fill="none" stroke="${K}" stroke-width="1.200"/>`],
  mcil: ['#C9D6DC', `<path d="M5 9h22v5H5zM5 28h22v4.500H5z" fill="${K}"/><path d="M6.500 14h3v14h-3zM22.500 14h3v14h-3z" fill="#8D949A"/><path d="M12 14h8v5h-8z" fill="#F3B44A"/><path d="M10.500 19h11v2.500h-11z" fill="${K}"/><path d="M9.500 26h13v1.600h-13z" fill="${W}"/>`],
};
const MARK = '<svg class="stamp-mark" viewBox="0 0 48 34" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.300"><circle cx="17" cy="17" r="14"/><circle cx="17" cy="17" r="9.500"/><path d="M31 9c3-2.500 5 2.500 8 0s5 2.500 8 0M32 14.500c3-2.500 5 2.500 8 0s4 1.500 7 0M32 20c3-2.500 5 2.500 8 0s4 1.500 7 0M31 25.500c3-2.500 5 2.500 8 0s5 2.500 8 0"/></g><path d="m17 11.500 1.600 3.500 3.900.4-2.900 2.600.8 3.800-3.400-2-3.400 2 .8-3.800-2.900-2.600 3.900-.4z" fill="currentColor"/></svg>';

export function createStamps(host, { onPick } = {}) {
  host.innerHTML = STOPS.map((s, i) => {
    const [bg, art] = ART[s.key];
    return `<li><button type="button" class="stamp" data-i="${i}" style="--tilt:${[-7, 5, -4, 8, -9, 4, -6, 7][i]}deg" title="${s.name}" aria-label="Walk to ${s.name}"><span class="stamp-paper"><svg viewBox="0 0 32 40" aria-hidden="true"><path d="M0 0h32v40H0z" fill="${bg}"/>${art}</svg></span>${MARK}</button></li>`;
  }).join('');
  const all = [...host.querySelectorAll('.stamp')];
  host.addEventListener('click', (e) => { const b = e.target.closest('.stamp'); if (b) onPick(+b.dataset.i); });
  return {
    mark(i) {
      all.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      all[i].classList.add('is-marked');
    },
  };
}
