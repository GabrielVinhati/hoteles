import { Icon } from "@/components/ui/icon";

interface Amenity {
  icon: string;
  label: string;
}

interface RoomCardProps {
  name: string;
  description?: string;
  capacityLabel?: string;
  size?: string;
  amenities?: Amenity[];
  isPremium?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function RoomCard({
  name,
  description,
  capacityLabel,
  size,
  amenities,
  isPremium = false,
  onEdit,
  onDelete,
}: RoomCardProps) {
  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-[0px_12px_32px_rgba(25,28,30,0.06)] p-6 relative flex flex-col group hover:bg-surface-bright transition-colors">
      {/* Accent bar */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-0.5 ${
          isPremium ? "bg-tertiary" : "bg-primary"
        } opacity-50 group-hover:opacity-100 transition-opacity`}
      />

      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-medium text-on-surface">{name}</h3>
            {isPremium && (
              <span className="bg-tertiary-container text-on-tertiary-fixed text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
                Premium
              </span>
            )}
          </div>
          {description && (
            <p className="text-sm text-on-surface-variant mt-1">
              {description}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {onEdit && (
            <button
              onClick={onEdit}
              className="text-primary hover:bg-surface-container p-1.5 rounded text-sm transition-colors"
              title="Edit"
            >
              <Icon name="edit" className="text-xl" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="text-error hover:bg-error-container p-1.5 rounded text-sm transition-colors"
              title="Delete"
            >
              <Icon name="delete" className="text-xl" />
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6 flex-1">
        {capacityLabel && (
          <div className="bg-surface-container-low p-3 rounded-lg">
            <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1 flex items-center gap-1">
              <Icon name="group" className="text-sm" />
              Max Capacity
            </p>
            <p className="text-sm font-medium text-on-surface">
              {capacityLabel}
            </p>
          </div>
        )}
        {size && (
          <div className="bg-surface-container-low p-3 rounded-lg">
            <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1 flex items-center gap-1">
              <Icon name="square_foot" className="text-sm" />
              Base Size
            </p>
            <p className="text-sm font-medium text-on-surface">{size}</p>
          </div>
        )}
      </div>

      {/* Amenities */}
      {amenities && amenities.length > 0 && (
        <div>
          <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
            Amenities
          </p>
          <div className="flex flex-wrap gap-2">
            {amenities.map((a) => (
              <span
                key={a.label}
                className="bg-surface-container-highest text-on-surface-variant text-xs px-2.5 py-1 rounded-md flex items-center gap-1"
              >
                <Icon name={a.icon} className="text-sm" />
                {a.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
