import { SarahInitial } from "@/components/SarahInitial";
import { SealMark } from "@/components/SealMark";
import { weddingConfig } from "@/config/wedding";

type SaveDateMarkProps = {
  className?: string;
  headingId?: string;
  includeVenue?: boolean;
  sealPriority?: boolean;
  sealSize?: number;
  titleElement?: "h1" | "span";
};

export function SaveDateMark({
  className = "",
  headingId,
  includeVenue = false,
  sealPriority = false,
  sealSize = 160,
  titleElement: TitleElement = "span"
}: SaveDateMarkProps) {
  const [firstName, secondName] = weddingConfig.couple.orderedNames;

  return (
    <div className={`save-date-mark ${className}`}>
      <SealMark className="save-date-mark__seal" priority={sealPriority} size={sealSize} />
      <p className="save-date-mark__kicker">Save the Date</p>
      <TitleElement className="save-date-mark__names" id={headingId} aria-label={weddingConfig.couple.displayName}>
        <span>
          <span className="save-date-mark__accessible-initial">S</span>
          <SarahInitial className="save-date-mark__sarah-initial" />
          {firstName.slice(1)}
        </span>
        <span className="save-date-mark__amp">&amp;</span>
        <span>{secondName}</span>
      </TitleElement>
      <p className="save-date-mark__date">{weddingConfig.date.shortLabel}</p>
      {includeVenue ? (
        <p className="save-date-mark__venue">{weddingConfig.venue.reception}</p>
      ) : null}
    </div>
  );
}
