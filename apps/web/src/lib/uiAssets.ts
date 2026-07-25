/** Paths for assets/img/ui (served at /img/ui). */

export const UI_IMG = '/img/ui'

export const ui = {
  panelDialogue: `${UI_IMG}/panel_dialogue.png`,
  toastNewTask: `${UI_IMG}/toast_new_task.png`,
  btnPrimary: `${UI_IMG}/btn_primary.png`,
  btnSecondary: `${UI_IMG}/btn_secondary.png`,
  btnSuccess: `${UI_IMG}/btn_success.png`,
  btnAlert: `${UI_IMG}/btn_alert.png`,
  tabActive: `${UI_IMG}/tab_active.png`,
  tabInactive: `${UI_IMG}/tab_inactive.png`,
  utilRefresh: `${UI_IMG}/util_refresh.png`,
  utilExpand: `${UI_IMG}/util_expand.png`,
  panelFill: `${UI_IMG}/panel_fill.png`,
  iconNotebook: `${UI_IMG}/icon_notebook.png`,
  iconEnvelope: `${UI_IMG}/icon_envelope.png`,
  iconMug: `${UI_IMG}/icon_mug.png`,
  iconBadge: `${UI_IMG}/icon_badge.png`,
  iconPhone: `${UI_IMG}/icon_phone.png`,
  iconFolder: `${UI_IMG}/icon_folder.png`,
  iconLocation: `${UI_IMG}/icon_location.png`,
  iconCalendar: `${UI_IMG}/icon_calendar.png`,
  iconSettings: `${UI_IMG}/icon_settings.png`,
  iconMail: `${UI_IMG}/icon_mail.png`,
  iconLock: `${UI_IMG}/icon_lock.png`,
  iconTrophy: `${UI_IMG}/icon_trophy.png`,
  iconCloud: `${UI_IMG}/icon_cloud.png`,
} as const

export type UiBtnVariant = 'primary' | 'secondary' | 'success' | 'alert'

export function uiBtn(variant: UiBtnVariant): string {
  switch (variant) {
    case 'secondary':
      return ui.btnSecondary
    case 'success':
      return ui.btnSuccess
    case 'alert':
      return ui.btnAlert
    default:
      return ui.btnPrimary
  }
}

/** Map inventory item ids → 24×24 chrome icons */
export function inventoryIcon(itemId: string): string {
  switch (itemId) {
    case 'laptop':
      return ui.iconNotebook
    case 'phone':
      return ui.iconPhone
    case 'sticky_notes':
      return ui.iconBadge
    case 'snack':
      return ui.iconFolder
    case 'drink':
      return ui.iconMug
    case 'document':
      return ui.iconEnvelope
    default:
      return ui.iconFolder
  }
}

export const deskTabIcon: Record<string, string> = {
  tasks: ui.iconNotebook,
  email: ui.iconMail,
  slack: ui.iconPhone,
  research: ui.iconFolder,
}
