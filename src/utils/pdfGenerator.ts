import { jsPDF } from 'jspdf';
import {
  Destination,
  ItineraryDay,
  PriceBreakdownResult,
  TripConfig,
} from '../types/travel';
import { vehicleOptions } from '../data/vehicles';
import { hotelOptions } from '../data/hotels';
import { buildValidatedTripSummary } from './tripSummary';
import { getDestinationCity } from './destinationMeta';

const ARROW_CHAR = '\u2192';
const SYMBOL_RIGHT_ARROW = String.fromCharCode(0xae);

function asciiINR(amount: number): string {
  return `INR ${Math.round(amount).toLocaleString('en-IN')}`;
}

/**
 * Normalizes non-WinAnsi Unicode punctuation so jsPDF built-in Helvetica never
 * switches to UTF-16BE (which causes corrupted characters and wide letter spacing).
 * Preserves `\u2192` (→) for explicit Symbol-font arrow rendering.
 */
export function normalizePdfText(input: string): string {
  return (input || '')
    .replace(/\u20B9/g, 'INR ')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\xFF\u2192]/g, '');
}

interface TextSegment {
  text: string;
  isArrow: boolean;
}

function wrapTextWithArrows(
  doc: jsPDF,
  rawText: string,
  maxWidth: number,
  fontSize: number,
  fontStyle: 'normal' | 'bold'
): TextSegment[][] {
  const normalized = normalizePdfText(rawText);
  if (!normalized.trim()) return [[]];

  doc.setFont('helvetica', fontStyle);
  doc.setFontSize(fontSize);

  const arrowAdvance = fontSize * 0.95;
  // Split into atomic word/arrow tokens preserving spaces cleanly
  const rawTokens = normalized.split(/(\s+|\u2192)/).filter((t) => t.length > 0);
  const lines: TextSegment[][] = [];
  let currentLine: TextSegment[] = [];
  let currentWidth = 0;

  for (const token of rawTokens) {
    const isArrow = token === ARROW_CHAR;
    const isSpace = /^\s+$/.test(token);

    if (currentLine.length === 0 && isSpace) continue;

    const tokenWidth = isArrow ? arrowAdvance : doc.getTextWidth(token);

    if (currentWidth + tokenWidth > maxWidth && currentLine.length > 0 && !isSpace) {
      // Trim trailing space on current line
      if (
        currentLine.length > 0 &&
        !currentLine[currentLine.length - 1].isArrow &&
        /^\s+$/.test(currentLine[currentLine.length - 1].text)
      ) {
        currentLine.pop();
      }
      lines.push(currentLine);
      currentLine = [];
      currentWidth = 0;
    }

    if (isArrow) {
      currentLine.push({ text: ARROW_CHAR, isArrow: true });
      currentWidth += tokenWidth;
    } else {
      // Merge consecutive non-arrow strings for crisp WinAnsi kerning
      const last = currentLine[currentLine.length - 1];
      if (last && !last.isArrow) {
        last.text += token;
      } else {
        currentLine.push({ text: token, isArrow: false });
      }
      currentWidth += tokenWidth;
    }
  }

  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  return lines;
}

function drawTextWithArrows(
  doc: jsPDF,
  rawText: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  fontSize: number,
  fontStyle: 'normal' | 'bold',
  color: [number, number, number]
): number {
  const lines = wrapTextWithArrows(doc, rawText, maxWidth, fontSize, fontStyle);
  const arrowAdvance = fontSize * 0.95;

  doc.setTextColor(color[0], color[1], color[2]);

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx];
    const lineY = y + lineIdx * lineHeight;
    let cursorX = x;

    for (const seg of line) {
      if (seg.isArrow) {
        doc.setFont('symbol', 'normal');
        doc.setFontSize(fontSize);
        doc.text(SYMBOL_RIGHT_ARROW, cursorX, lineY);
        cursorX += arrowAdvance;
      } else {
        doc.setFont('helvetica', fontStyle);
        doc.setFontSize(fontSize);
        doc.text(seg.text, cursorX, lineY);
        cursorX += doc.getTextWidth(seg.text);
      }
    }
  }

  return lines.length * lineHeight;
}

function drawSectionHeading(
  doc: jsPDF,
  title: string,
  margin: number,
  y: number,
  maxWidth: number
): number {
  doc.setFillColor(234, 249, 252);
  doc.setDrawColor(185, 233, 244);
  doc.roundedRect(margin, y - 13, maxWidth, 22, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(0, 79, 80);
  doc.text(normalizePdfText(title), margin + 8, y + 2);
  return y + 22;
}

export function buildTripPdfDocument(
  config: TripConfig,
  destinations: Destination[],
  _breakdownOverride?: PriceBreakdownResult,
  _itineraryOverride?: ItineraryDay[],
  referenceNumber?: string
): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  // Single reliable source of truth for all dates, title, distance, pricing, and itinerary
  const summary = buildValidatedTripSummary(config, destinations);
  const breakdown = summary.breakdown;
  const itinerary = summary.itinerary;
  const pickup = summary.pickup;

  const vehicle = vehicleOptions.find((v) => v.vehicleId === config.vehicleId);
  const hotel = hotelOptions.find((h) => h.id === config.hotelId);

  const pageWidth = 595.28;
  const margin = 42;
  const maxWidth = pageWidth - margin * 2;
  const topMargin = 46;
  const bottomLimit = 782;
  let y = topMargin;

  const ensureSpace = (neededHeight: number) => {
    if (y > topMargin && y + neededHeight > bottomLimit) {
      doc.addPage();
      y = topMargin;
    }
  };

  // Header Banner
  doc.setFillColor(0, 91, 91);
  doc.rect(0, 0, pageWidth, 92, 'F');
  doc.setFillColor(246, 196, 69);
  doc.rect(0, 92, pageWidth, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Explore India - Trip Estimate & Itinerary', margin, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(185, 233, 244);
  const subtitle = `${summary.validatedTitle}  |  ${
    referenceNumber ? `Ref: ${referenceNumber}` : 'Custom Trip Summary'
  }`;
  drawTextWithArrows(
    doc,
    subtitle,
    margin,
    58,
    maxWidth,
    13,
    10,
    'normal',
    [185, 233, 244]
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(246, 196, 69);
  doc.text(
    'North & South India Tourism  |  Transparent Sample Estimate (Non-binding)',
    margin,
    77
  );

  y = 118;

  // Section 1: Trip Summary
  const distanceDetail =
    breakdown.hasEstimatedDistance && (breakdown.verifiedDistanceKm || 0) > 0
      ? `${breakdown.totalDistanceKm.toLocaleString('en-IN')} km (${breakdown.verifiedDistanceKm?.toLocaleString('en-IN')} km verified, ${breakdown.estimatedDistanceKm?.toLocaleString('en-IN')} km estimated)`
      : breakdown.hasEstimatedDistance
      ? `${breakdown.totalDistanceKm.toLocaleString('en-IN')} km (Estimated)`
      : `${breakdown.totalDistanceKm.toLocaleString('en-IN')} km (Verified)`;

  const destSummary =
    destinations
      .map((d) => {
        const city = getDestinationCity(d);
        return city.toLowerCase() === d.name.toLowerCase()
          ? `${d.name} (${d.state})`
          : `${d.name} - ${city} (${d.state})`;
      })
      .join(` ${ARROW_CHAR} `) || 'None selected';

  const summaryRows: Array<[string, string]> = [
    ['Pickup Location', `${pickup.name} (${config.roundTrip ? 'Round Trip' : 'One Way'})`],
    ['Selected Route', destSummary],
    [
      'Travel Dates',
      `${summary.startDateDisplay} to ${summary.endDateDisplay} (${breakdown.days} Days / ${breakdown.nights} Nights)`,
    ],
    [
      'Travelers',
      `${config.travelers.adults} Adults, ${config.travelers.children} Children, ${config.travelers.seniorCitizens} Seniors, ${config.travelers.infants} Infants (${breakdown.payingTravelers} paying)`,
    ],
    [
      'Vehicle & Distance',
      `${vehicle?.vehicleName || config.vehicleId}  |  ${distanceDetail}`,
    ],
    [
      'Accommodation',
      breakdown.nights === 0
        ? 'Day Trip (No overnight stay)'
        : `${hotel?.hotelCategory || config.hotelId} (${breakdown.roomsRequired} room(s) x ${summary.accommodationNights} night(s))`,
    ],
    ['Meal Plan', `${config.mealPlan} (${config.dietaryPreference})`],
  ];

  // Keep section heading with at least first two summary rows
  ensureSpace(64);
  y = drawSectionHeading(doc, '1. Trip Summary', margin, y, maxWidth);

  const labelColWidth = 118;
  const valueColWidth = maxWidth - labelColWidth - 10;

  for (const [label, val] of summaryRows) {
    const valLines = wrapTextWithArrows(doc, val, valueColWidth, 9.5, 'normal');
    const rowHeight = Math.max(15, valLines.length * 13) + 3;
    ensureSpace(rowHeight);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(0, 79, 80);
    doc.text(`${normalizePdfText(label)}:`, margin + 4, y);

    drawTextWithArrows(
      doc,
      val,
      margin + labelColWidth,
      y,
      valueColWidth,
      13,
      9.5,
      'normal',
      [24, 66, 67]
    );

    y += rowHeight;
  }

  if (summary.feasibilityWarning) {
    const warnLines = wrapTextWithArrows(
      doc,
      `Schedule Notice: ${summary.feasibilityWarning}`,
      maxWidth - 16,
      8.5,
      'normal'
    );
    const warnHeight = warnLines.length * 11.5 + 14;
    ensureSpace(warnHeight + 6);
    doc.setFillColor(255, 249, 236);
    doc.setDrawColor(246, 196, 69);
    doc.roundedRect(margin, y, maxWidth, warnHeight, 4, 4, 'FD');
    drawTextWithArrows(
      doc,
      `Schedule Notice: ${summary.feasibilityWarning}`,
      margin + 8,
      y + 13,
      maxWidth - 16,
      11.5,
      8.5,
      'normal',
      [150, 50, 50]
    );
    y += warnHeight + 8;
  }

  y += 10;

  // Section 2: Cost Breakdown Table
  const costRows: Array<{ label: string; value: string; sub?: string }> = [
    {
      label: `Transportation (${breakdown.totalDistanceKm.toLocaleString('en-IN')} km x INR ${vehicle?.pricePerKm ?? 15}/km)`,
      value: asciiINR(breakdown.transportationBaseCost),
    },
    {
      label: `Accommodation (${breakdown.roomsRequired} room(s) x ${breakdown.nights} night(s))`,
      value: asciiINR(breakdown.accommodationCost),
    },
    {
      label: `Food & Meals (${breakdown.payingTravelers} paying x ${breakdown.days} day(s))`,
      value: asciiINR(breakdown.foodCost),
    },
    {
      label: 'Sightseeing & Activities',
      value: asciiINR(breakdown.sightseeingCost),
    },
    {
      label: 'Other Expenses',
      value: asciiINR(breakdown.otherExpensesCost),
      sub: `Driver ${asciiINR(breakdown.driverAllowanceTotal)} | Tolls ${asciiINR(breakdown.tollEstimateTotal)} | Parking ${asciiINR(breakdown.parkingEstimateTotal)}`,
    },
    {
      label: 'Subtotal',
      value: asciiINR(breakdown.subtotal),
    },
    {
      label: `Contingency (${config.contingencyPercent}%)`,
      value: asciiINR(breakdown.contingencyAmount),
    },
    {
      label: `Estimated Taxes / GST (${config.taxPercent}%)`,
      value: asciiINR(breakdown.taxAmount),
    },
  ];

  const estimatedTableHeight = 28 + costRows.length * 19 + 46;
  ensureSpace(estimatedTableHeight);
  y = drawSectionHeading(
    doc,
    '2. Transparent Cost Breakdown (Sample INR Estimates)',
    margin,
    y,
    maxWidth
  );

  for (let idx = 0; idx < costRows.length; idx++) {
    const row = costRows[idx];
    const rowHeight = row.sub ? 27 : 18;
    ensureSpace(rowHeight);

    if (idx % 2 === 0) {
      doc.setFillColor(247, 251, 252);
      doc.rect(margin, y - 11, maxWidth, rowHeight, 'F');
    }

    const isSubtotal = row.label === 'Subtotal';
    doc.setFont('helvetica', isSubtotal ? 'bold' : 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(isSubtotal ? 0 : 24, isSubtotal ? 79 : 66, isSubtotal ? 80 : 67);
    doc.text(normalizePdfText(row.label), margin + 8, y);
    doc.setFont('helvetica', 'bold');
    doc.text(row.value, margin + maxWidth - 8, y, { align: 'right' });

    if (row.sub) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(75, 110, 111);
      doc.text(normalizePdfText(row.sub), margin + 12, y + 11);
    }

    y += rowHeight;
  }

  // Total Box
  ensureSpace(48);
  y += 4;
  doc.setFillColor(0, 79, 80);
  doc.roundedRect(margin, y - 4, maxWidth, 40, 5, 5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('Total Estimated Package Price', margin + 10, y + 12);
  doc.setTextColor(246, 196, 69);
  doc.text(asciiINR(breakdown.totalEstimatedPrice), margin + maxWidth - 10, y + 12, {
    align: 'right',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(185, 233, 244);
  doc.text(
    `Estimated Cost Per Person (${breakdown.payingTravelers} paying traveler(s))`,
    margin + 10,
    y + 27
  );
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(asciiINR(breakdown.costPerPerson), margin + maxWidth - 10, y + 27, {
    align: 'right',
  });

  y += 54;

  // Section 3: Smart Day-by-Day Itinerary (Keep each Day Card intact on one page!)
  if (itinerary.length > 0) {
    ensureSpace(110);
    y = drawSectionHeading(
      doc,
      `3. Day-by-Day Itinerary (${itinerary.length} Days / ${Math.max(0, itinerary.length - 1)} Nights)`,
      margin,
      y,
      maxWidth
    );

    const cardPaddingX = 10;
    const innerWidth = maxWidth - cardPaddingX * 2;
    const rightMetricReserve = 108;
    const titleWidth = innerWidth - rightMetricReserve;

    for (const day of itinerary) {
      const headingText = `Day ${day.dayNumber} (${day.dateLabel}): ${day.routeTitle}`;
      const headingLines = wrapTextWithArrows(doc, headingText, titleWidth, 10, 'bold');
      const headingHeight = headingLines.length * 13;

      const warnLines = day.paceWarning
        ? wrapTextWithArrows(doc, day.paceWarning, innerWidth - 8, 8.5, 'normal')
        : [];
      const warnHeight = warnLines.length > 0 ? warnLines.length * 11 + 8 : 0;

      const itemBlocks = day.placesToVisit.map((item) =>
        wrapTextWithArrows(doc, `- ${item}`, innerWidth - 6, 9, 'normal')
      );
      const itemsHeight = itemBlocks.reduce((s, lines) => s + lines.length * 12 + 2, 0);

      const hotelText =
        day.hotelLocation && day.hotelLocation !== 'None'
          ? `${day.hotelCategory} (${day.hotelLocation})`
          : day.hotelCategory;
      const footerMeta = `Meals: ${day.meals}  |  Stay: ${hotelText}  |  Overnight: ${day.overnightLocation}`;
      const footerLines = wrapTextWithArrows(doc, footerMeta, innerWidth, 8.5, 'normal');
      const footerHeight = footerLines.length * 11;

      const cardHeight =
        12 +
        headingHeight +
        6 +
        warnHeight +
        itemsHeight +
        8 +
        footerHeight +
        10;

      // Never split a day card across pages (unless taller than an entire page)
      if (cardHeight <= bottomLimit - topMargin) {
        ensureSpace(cardHeight + 8);
      } else {
        ensureSpace(headingHeight + 48);
      }

      const cardTop = y - 6;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(212, 234, 234);
      doc.roundedRect(margin, cardTop, maxWidth, cardHeight, 5, 5, 'FD');

      // Card top accent strip
      doc.setFillColor(234, 249, 252);
      doc.roundedRect(margin, cardTop, maxWidth, headingHeight + 14, 5, 5, 'F');
      doc.rect(margin, cardTop + headingHeight + 8, maxWidth, 6, 'F');

      let cy = cardTop + 14;

      // Day heading + right-aligned distance/hours
      drawTextWithArrows(
        doc,
        headingText,
        margin + cardPaddingX,
        cy,
        titleWidth,
        13,
        10,
        'bold',
        [0, 79, 80]
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(0, 91, 91);
      const distLabel =
        day.isRouteAvailable === false
          ? 'Route unavailable'
          : `${day.travelDistanceKm.toLocaleString('en-IN')} km (~${day.estimatedHours} hrs)`;
      doc.text(distLabel, margin + maxWidth - cardPaddingX, cy, { align: 'right' });

      cy += headingHeight + 8;

      if (day.paceWarning) {
        drawTextWithArrows(
          doc,
          day.paceWarning,
          margin + cardPaddingX + 2,
          cy,
          innerWidth - 8,
          11,
          8.5,
          'normal',
          [170, 55, 55]
        );
        cy += warnHeight;
      }

      for (const item of day.placesToVisit) {
        const usedH = drawTextWithArrows(
          doc,
          `- ${item}`,
          margin + cardPaddingX + 4,
          cy,
          innerWidth - 6,
          12,
          9,
          'normal',
          [24, 66, 67]
        );
        cy += usedH + 2;
      }

      cy += 3;
      doc.setDrawColor(232, 242, 242);
      doc.line(margin + cardPaddingX, cy - 6, margin + maxWidth - cardPaddingX, cy - 6);

      drawTextWithArrows(
        doc,
        footerMeta,
        margin + cardPaddingX,
        cy + 4,
        innerWidth,
        11,
        8.5,
        'normal',
        [75, 110, 111]
      );

      y = cardTop + cardHeight + 10;
    }
  }

  // Consistent footer with Page X of Y across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(212, 234, 234);
    doc.line(margin, 800, pageWidth - margin, 800);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(75, 110, 111);
    doc.text(
      normalizePdfText(
        `${summary.validatedTitle}  |  ${summary.startDateDisplay} to ${summary.endDateDisplay}`
      ),
      margin,
      814
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, 814, {
      align: 'right',
    });
  }

  return doc;
}

export function downloadTripPdf(
  config: TripConfig,
  destinations: Destination[],
  breakdown?: PriceBreakdownResult,
  itinerary?: ItineraryDay[],
  referenceNumber?: string
): void {
  const doc = buildTripPdfDocument(
    config,
    destinations,
    breakdown,
    itinerary,
    referenceNumber
  );
  const summary = buildValidatedTripSummary(config, destinations);
  doc.save(
    `ExploreIndia-${(summary.validatedTitle || 'Trip-Summary').replace(/[^a-z0-9]+/gi, '-')}.pdf`
  );
}

export function buildWhatsAppShareUrl(
  config: TripConfig,
  destinations: Destination[],
  _breakdown?: PriceBreakdownResult,
  referenceNumber?: string
): string {
  const summary = buildValidatedTripSummary(config, destinations);
  const breakdown = summary.breakdown;
  const destList = destinations
    .map((d) => {
      const city = getDestinationCity(d);
      return city.toLowerCase() === d.name.toLowerCase() ? d.name : `${d.name} (${city})`;
    })
    .join(' -> ');

  const lines = [
    `*${summary.validatedTitle} - Custom Trip Estimate*`,
    referenceNumber ? `Ref: ${referenceNumber}` : '',
    `Route: ${summary.pickup.name} -> ${destList}${config.roundTrip ? ` -> ${summary.pickup.name}` : ''}`,
    `Dates: ${summary.startDateDisplay} to ${summary.endDateDisplay} (${breakdown.days}D/${breakdown.nights}N)`,
    `Travelers: ${breakdown.totalPassengers} (${breakdown.payingTravelers} paying)`,
    `Est. Distance: ${breakdown.totalDistanceKm} km`,
    `Est. Total: INR ${breakdown.totalEstimatedPrice.toLocaleString('en-IN')} (INR ${breakdown.costPerPerson.toLocaleString('en-IN')}/person)`,
    `Note: Indicative frontend estimate based on sample rates.`,
  ].filter(Boolean);

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}
