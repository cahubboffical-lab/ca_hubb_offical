import StaysSearchClient from "@/components/PagesComponent/ShortStay/StaysSearchClient";
export const metadata = {
    title: "Book Short Stays And 24-Hour Rooms in Pakistan | CA HUBB",
    description: "Book short stays and 24-hour rooms across Pakistan with CA HUBB. Explore furnished apartments, guesthouses, private rooms and homes with flexible stay options.",
    keywords: [
        "Short stays in Pakistan",
        "24-hour room booking in Pakistan",
        "Book rooms in Pakistan",
        "Short-term accommodation in Pakistan",
        "Hourly room booking in Pakistan",
        "Book short stays in Pakistan",
        "Book a room for 24 hours",
        "Book rooms online in Pakistan",
        "Book furnished apartments in Pakistan",
        "Book guest houses in Pakistan",
        "Book private rooms in Pakistan",
        "Furnished apartments in Pakistan",
        "Guest houses in Pakistan",
        "Private rooms for rent",
        "Entire home rentals",
        "Daily rental apartments",
        "Overnight stays in Pakistan",
        "Weekly stays in Pakistan",
        "Monthly stays in Pakistan",
        "CA HUBB Stays",
    ],
    alternates: {
        canonical: "https://cahubb.com/property/short-stay",
    },
    robots: {
        index: false,
        follow: true,
    },
    openGraph: {
        type: "website",
        title: "Book Short Stays And 24-Hour Rooms in Pakistan | CA HUBB",
        description: "Discover short stays and 24-hour rooms across Pakistan. Explore furnished apartments, guesthouses, private rooms and homes on CA HUBB.",
        url: "https://cahubb.com/property/short-stay",
        siteName: "CA HUBB",
        locale: "en_PK",
    },
    twitter: {
        card: "summary_large_image",
        title: "Book Short Stays And 24-Hour Rooms in Pakistan | CA HUBB",
        description: "Find short stays, 24-hour rooms, furnished apartments and guesthouses across Pakistan.",
    },
};
export default function StaysPage() {
    return <>
  <StaysSearchClient />

  {/* PV_STAYS_NEAR_ME_SEO_V1 */}
  <section aria-labelledby="stays-near-me-heading" className="mx-auto max-w-7xl px-4 py-12">
    <h2 id="stays-near-me-heading" className="text-2xl font-bold">
      Find Short Stays and Rooms Near You
    </h2>

    <p className="mt-4 max-w-3xl">
      Looking for room rent near me, short stays
      near me, or furnished accommodation for a
      short visit? Explore available rooms,
      guesthouses, apartments and homes on
      CA HUBB. Search by city or area
      to find accommodation that suits your trip.
    </p>

    <h3 className="mt-8 text-xl font-semibold">
      Hourly Rooms and Flexible Stays
    </h3>

    <p className="mt-3 max-w-3xl">
      Searching for hourly rooms near me or
      a room for a few hours? Some hosts may
      offer short-duration bookings.
      Whether you need a room for 2, 3, 4 or
      6 hours, check the individual listing
      for its supported duration, pricing
      and booking conditions.
    </p>

    <h3 className="mt-8 text-xl font-semibold">
      One-Day and 24-Hour Accommodation
    </h3>

    <p className="mt-3 max-w-3xl">
      Explore rooms for one day, 24-hour stays
      and overnight accommodation in Pakistan.
      Depending on the host, listings may
      provide nightly, weekly or monthly
      booking options. Always review the
      available stay plans before booking.
    </p>

    <h3 className="mt-8 text-xl font-semibold">
      Find Accommodation by Location
    </h3>

    <p className="mt-3 max-w-3xl">
      Search for short stays in Lahore and
      other Pakistani cities as listings
      become available. Browse accommodation
      by your preferred city or neighborhood,
      compare property details and select a
      suitable booking option.
    </p>

    <div className="mt-8 border-t pt-6">
      <h3 className="text-xl font-semibold">
        Frequently Asked Questions
      </h3>

      <h4 className="mt-5 font-medium">
        Can I find room rent near me?
      </h4>

      <p className="mt-2">
        You can search CA HUBB stays
        by city or area to discover nearby
        accommodation options. Results are
        not automatically ordered by your
        live GPS location.
      </p>

      <h4 className="mt-5 font-medium">
        Can I book a room for 4 hours?
      </h4>

      <p className="mt-2">
        Short-duration bookings depend on
        the plans offered by each host.
        Check the listing to confirm whether
        a four-hour or another hourly
        booking option is supported.
      </p>

      <h4 className="mt-5 font-medium">
        Are 24-hour rooms available?
      </h4>

      <p className="mt-2">
        Availability depends on the
        individual listing and its
        configured booking plans.
        Review the stay details and
        conditions before reserving.
      </p>
    </div>
  </section>
    </>;
}
