"use client"

import { Button } from "@/components/ui/button"
import { Eye, Edit, Trash2 } from "lucide-react"

interface ActionButtonsProps {
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
  viewLabel?: string
  editLabel?: string
  deleteLabel?: string
  showLabels?: boolean
  className?: string
}

export function ActionButtons({
  onView,
  onEdit,
  onDelete,
  viewLabel = "View",
  editLabel = "Edit",
  deleteLabel = "Delete",
  showLabels = false,
  className = "",
}: ActionButtonsProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {onView && (
        <Button
          variant="outline"
          size={showLabels ? "sm" : "icon"}
          className="bg-accent text-accent-foreground"
          onClick={onView}
        >
          <Eye className="h-4 w-4" />
          {showLabels && <span className="ml-2">{viewLabel}</span>}
        </Button>
      )}

      {onEdit && (
        <Button
          variant="outline"
          size={showLabels ? "sm" : "icon"}
          className="bg-secondary text-secondary-foreground"
          onClick={onEdit}
        >
          <Edit className="h-4 w-4" />
          {showLabels && <span className="ml-2">{editLabel}</span>}
        </Button>
      )}

      {onDelete && (
        <Button variant="destructive" size={showLabels ? "sm" : "icon"} onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
          {showLabels && <span className="ml-2">{deleteLabel}</span>}
        </Button>
      )}
    </div>
  )
}

