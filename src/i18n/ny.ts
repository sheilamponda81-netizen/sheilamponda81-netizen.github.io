import type { TranslationKey } from './en';

/**
 * Chichewa strings. Partial on purpose: any missing key falls back to English.
 * These should be reviewed by a native speaker before launch.
 */
export const ny: Partial<Record<TranslationKey, string>> = {
  tagline: 'Pezani petulo, dizilo ndi palafini pafupi nanu, zosinthidwa ndi ogwira ntchito pa malo ogulitsira.',
  demoBanner: 'Ichi ndi chitsanzo: masiteshoni ndi achitsanzo ndipo zosintha zimasungidwa pa msakatuli uyu wokha.',
  resetDemo: 'Bwezeretsani',

  'nav.home': 'Patsogolo',
  'nav.login': 'Lowani (ogwira ntchito)',
  'nav.logout': 'Tulukani',
  'nav.dashboard': 'Siteshoni yanga',
  'nav.admin': 'Oyang’anira',
  'nav.language': 'Chilankhulo',

  'region.northern': 'Chigawo cha Kumpoto',
  'region.central': 'Chigawo cha Pakati',
  'region.southern': 'Chigawo cha Kummwera',

  'fuel.petrol': 'Petulo',
  'fuel.diesel': 'Dizilo',
  'fuel.paraffin': 'Palafini',
  'status.available': 'Alipo',
  'status.none': 'Palibe',
  'status.yes': 'mafuta alipo',
  'status.no': 'mafuta palibe',

  'home.searchLabel': 'Sakani masiteshoni',
  'home.searchPlaceholder': 'Sakani dzina la siteshoni, dera kapena boma…',
  'home.stats': 'Masiteshoni {withFuel} mwa {total} ali ndi mafuta pano',
  'home.districtCount': '{withFuel}/{total} ali ndi mafuta',
  'home.noStations': 'Palibe masiteshoni pano',
  'home.results': 'Zotsatira',
  'home.noResults': 'Palibe siteshoni yofanana ndi “{q}”.',

  'district.back': 'Maboma onse',
  'district.title': 'Masiteshoni a mafuta ku {name}',
  'district.filterLabel': 'Onetsani masiteshoni okhala ndi',
  'district.filterAll': 'Onse',
  'district.filterAny': 'Mafuta aliwonse',
  'district.empty': 'Palibe masiteshoni omwe alembedwa m’boma ili.',
  'district.emptyFiltered': 'Palibe siteshoni yokhala ndi mafuta amenewa pano.',

  'station.location': 'Malo',
  'station.area': 'Dera',
  'station.landmark': 'Chizindikiro cha malo',
  'station.phone': 'Foni',
  'station.hours': 'Nthawi yotsegula',
  'station.openMap': 'Tsegulani pa Google Maps',
  'station.litres': 'Malita omwe alipo',
  'station.nextDelivery': 'Mafuta ena abwera',
  'station.lastRanOut': 'Anatha liti',
  'station.updated': 'Zasinthidwa {time}',
  'station.unknown': 'Sizinanenedwe',
  'station.history': 'Zosintha zaposachedwa',
  'station.noHistory': 'Palibe zosintha.',
  'station.notFound': 'Siteshoni sinapezeke.',
  'station.sample': 'Chitsanzo',
  'station.call': 'Imbani',

  'stale.warning': 'Zasinthidwa {time}: mwina sizolondola',

  'login.title': 'Kulowa kwa ogwira ntchito',
  'login.email': 'Imelo',
  'login.password': 'Mawu achinsinsi',
  'login.submit': 'Lowani',

  'dash.markAvailable': 'Alipo',
  'dash.markNone': 'Palibe',
  'dash.save': 'Sungani',
  'dash.saved': 'Zasungidwa',

  'admin.delete': 'Chotsani',
  'form.cancel': 'Siyani',

  'common.loading': 'Dikirani…',
  'common.error': 'Pali vuto. Yesaninso.',
  'common.retry': 'Yesaninso',
  'common.notFound': 'Tsambali silinapezeke.',
  'common.goHome': 'Bwererani patsogolo',
  'common.live': 'Pompano',

  'time.justNow': 'pompano',
  'time.minutesAgo': 'mphindi {n} zapitazo',
  'time.hoursAgo': 'maola {n} apitawo',
  'time.dayAgo': 'tsiku limodzi lapitalo',
  'time.daysAgo': 'masiku {n} apitawo',
  'time.inMinutes': 'mu mphindi {n}',
  'time.inHours': 'mu maola {n}',
  'time.inDay': 'mu tsiku limodzi',
  'time.inDays': 'mu masiku {n}',
};
