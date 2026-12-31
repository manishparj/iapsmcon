import { Bus, ExternalLink, MapPin, Navigation, Phone, Plane, Smartphone, TrainFront } from 'lucide-react';
import { ASSETS } from '../data/conferenceData';
import { AmbientDesertCanvas } from './AmbientDesertCanvas';
import { ResilientImage } from './ResilientImage';
import { KineticHeadline, SpatialParallaxBanner } from './SpatialMotion';

const TRANSIT_DISTANCES = [
  {
    id: 'airport',
    icon: Plane,
    mode: 'Airport',
    hub: 'Jodhpur Civil Airport (JDH), Ratanada',
    distance: '4.8 km',
    travelTime: '~12 min drive',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&origin=Jodhpur+Airport+JDH&destination=ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
  },
  {
    id: 'train-main',
    icon: TrainFront,
    mode: 'Railway Station (Main)',
    hub: 'Jodhpur Junction (JU), Station Road',
    distance: '5.4 km',
    travelTime: '~14 min drive',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&origin=Jodhpur+Junction+Railway+Station&destination=ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
  },
  {
    id: 'train-bgkt',
    icon: TrainFront,
    mode: 'Railway Station (Secondary)',
    hub: 'Bhagat Ki Kothi Railway Station (BGKT)',
    distance: '4.0 km',
    travelTime: '~10 min drive',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&origin=Bhagat+Ki+Kothi+Railway+Station+Jodhpur&destination=ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
  },
  {
    id: 'bus-stand',
    icon: Bus,
    mode: 'Bus Stand',
    hub: 'Raika Bagh / Central Bus Stand (RSRTC Paota), Jodhpur',
    distance: '7.0 km',
    travelTime: '~18 min drive',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&origin=RSRTC+Bus+Stand+Paota+Jodhpur&destination=ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
  },
];

const HIGHWAY_DISTANCES = [
  { city: 'Udaipur', distance: '250 km', route: 'NH-62 / NH-162 · ~4.5 hrs by road' },
  { city: 'Jaisalmer', distance: '280 km', route: 'NH-125 · ~4.5 hrs by road / train' },
  { city: 'Jaipur', distance: '335 km', route: 'NH-25 / NH-48 · Direct flights & Vande Bharat' },
];

export function PartnersView() {
  return (
    <div id="contact" className="pb-20 space-y-12 scroll-mt-32">
      {/* Compact Header */}
      <SpatialParallaxBanner
        className="border-b border-[#E0D8C8] bg-[#0D172A] min-h-[260px] sm:min-h-[300px] flex items-end"
        background={
          <>
            <ResilientImage
              src={ASSETS.contactBanner}
              alt="Conference secretariat reception helpdesk in sandstone and royal blue"
              fallbackTitle="Contact Us"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0A1326]/92 via-[#0A1326]/55 to-[#0A1326]/15"
            />
          </>
        }
      >
        <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 space-y-2">
          <p className="font-mono text-xs tracking-widest uppercase text-[#E8C57B] font-medium">
            IAPSMCON 2028 · Jodhpur
          </p>
          <KineticHeadline
            as="h1"
            text="Contact Us"
            className="font-serif text-4xl sm:text-5xl font-semibold text-white"
          />
          <p className="text-sm sm:text-base text-white/85 max-w-xl">
            Venue address, telephone &amp; mobile numbers, and travel distances from major transit
            hubs.
          </p>
        </div>
      </SpatialParallaxBanner>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Venue Address + Phone / Mobile */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Venue Address */}
          <div className="md:col-span-7 bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#183D7A]">
                <MapPin className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold text-[#171A21]">Venue Address</h2>
              </div>

              <address className="not-italic space-y-1.5 text-sm sm:text-base text-[#2F3440] leading-relaxed">
                <p className="font-semibold text-[#171A21]">
                  ICMR–National Institute of Health Research (NIHR), Jodhpur
                </p>
                <p>New Pali Road, Jodhpur</p>
                <p>Rajasthan – 342005, India</p>
              </address>

              <p className="text-xs text-[#525866] pt-2 border-t border-[#EFEAE0]">
                Jointly hosted with Department of Community Medicine, Dr. Sampurnanand Medical
                College (Dr. SNMC), Jodhpur. Final main auditorium hall details will be announced
                upon confirmation.
              </p>
            </div>

            <div className="pt-2">
              <a
                href="https://www.google.com/maps/search/?api=1&query=ICMR+NIIRNCD+New+Pali+Road+Jodhpur+342005"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                Open Venue in Google Maps
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Phone & Mobile */}
          <div className="md:col-span-5 bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#171A21]">
              Phone &amp; Mobile
            </h2>

            <dl className="space-y-4">
              <div className="flex items-start gap-3 pb-4 border-b border-[#EFEAE0]">
                <Phone className="w-4 h-4 text-[#183D7A] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#525866]">
                    Landline / Office Phone
                  </dt>
                  <dd className="text-sm font-medium text-[#171A21] mt-1 tabular-nums">
                    To be announced
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Smartphone className="w-4 h-4 text-[#0E6B6B] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#525866]">
                    Mobile / WhatsApp
                  </dt>
                  <dd className="text-sm font-medium text-[#171A21] mt-1 tabular-nums">
                    To be announced
                  </dd>
                </div>
              </div>
            </dl>

            <p className="text-xs text-[#525866] leading-relaxed pt-2 border-t border-[#EFEAE0]">
              Official conference telephone and mobile helpline numbers will be updated here once
              confirmed by the organizing secretariat.
            </p>
          </div>
        </section>

        {/* Distance from Train, Bus Stand & Airport */}
        <section className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-[#EFEAE0]">
            <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
              Travel Distances
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21] mt-1">
              Distance from Airport, Train &amp; Bus Stand
            </h2>
            <p className="text-xs sm:text-sm text-[#525866] mt-1">
              Approximate road distance from the host campus (ICMR–NIHR, New Pali Road, Jodhpur).
            </p>
          </div>

          <div className="divide-y divide-[#EFEAE0]">
            {TRANSIT_DISTANCES.map((hub) => {
              const Icon = hub.icon;
              return (
                <div
                  key={hub.id}
                  className="p-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF8F4] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#F4F0E7] border border-[#E0D8C8] flex items-center justify-center text-[#183D7A] shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B07C25]">
                        {hub.mode}
                      </p>
                      <h3 className="text-sm sm:text-base font-semibold text-[#171A21] break-words">
                        {hub.hub}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-5 pt-2 sm:pt-0 border-t border-[#EFEAE0] sm:border-t-0">
                    <div className="text-left sm:text-right">
                      <p className="font-mono text-base font-bold text-[#183D7A] tabular-nums">
                        {hub.distance}
                      </p>
                      <p className="text-xs text-[#525866] tabular-nums">{hub.travelTime}</p>
                    </div>
                    <a
                      href={hub.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Route from ${hub.hub}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#183D7A] border border-[#D8CFBE] hover:border-[#183D7A] hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      Route
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Highway / Nearby Cities Strip */}
          <div className="bg-[#FAF8F4] border-t border-[#E0D8C8] p-5 sm:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525866] mb-3">
              Major City Distances by Road
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {HIGHWAY_DISTANCES.map((item) => (
                <div
                  key={item.city}
                  className="bg-white border border-[#E0D8C8] rounded-lg px-4 py-3 flex items-baseline justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#171A21]">{item.city}</p>
                    <p className="text-[11px] text-[#525866]">{item.route}</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#183D7A] tabular-nums shrink-0">
                    {item.distance}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
