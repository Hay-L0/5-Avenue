"use client";

import type { ComponentProps } from "react";
import {
  Add,
  Archive,
  ArrowDown,
  ArrowDown2,
  ArrowLeft,
  ArrowLeft2,
  ArrowRight,
  ArrowRight2,
  ArrowUp,
  ArrowUp2,
  Calendar,
  CalendarTick,
  Call,
  Category,
  Chart21,
  ClipboardText,
  Clock,
  CloseCircle,
  Copy,
  Danger,
  Data2,
  DirectInbox,
  DocumentDownload,
  DocumentText,
  Edit2,
  Element4,
  EmojiHappy,
  ExportSquare,
  Eye,
  Filter,
  Flash,
  Game,
  Global,
  Grid2,
  HamburgerMenu,
  Home2,
  InfoCircle,
  Key,
  Link2,
  Lock,
  Login,
  Logout,
  Message,
  MessageQuestion,
  Messages2,
  Microphone2,
  Mobile,
  Monitor,
  Note1,
  NotificationBing,
  People,
  Play,
  Profile2User,
  Refresh2,
  RowVertical,
  SearchNormal1,
  Send2,
  Setting2,
  ShieldCross,
  ShieldSecurity,
  ShieldTick,
  Sms,
  SmsNotification,
  SmsTracking,
  TickCircle,
  Trash,
  User,
  UserTick,
  Video,
  VideoPlay,
  Warning2,
  Youtube,
  type IconProps,
} from "iconsax-reactjs";

export type AvenueIconProps = Omit<IconProps, "variant"> & {
  variant?: IconProps["variant"];
  size?: number;
  className?: string;
};

function makeIcon(
  Comp: React.ComponentType<IconProps>,
  defaultVariant: IconProps["variant"] = "Linear",
  extraClassName = ""
) {
  function AvenueWrappedIcon({
    size = 18,
    variant = defaultVariant,
    color = "currentColor",
    className = "",
    ...rest
  }: AvenueIconProps) {
    return (
      <Comp
        size={size}
        variant={variant}
        color={color}
        aria-hidden={rest["aria-label"] ? undefined : true}
        className={`shrink-0 ${extraClassName} ${className}`.trim()}
        {...rest}
      />
    );
  }
  return AvenueWrappedIcon;
}

/** Editorial Iconsax icon registry for The 5th Avenue (public + admin). */
export const IconArrowUpRight = makeIcon(ArrowUp, "Linear", "rotate-45");
export const IconArrowDownRight = makeIcon(ArrowDown, "Linear", "-rotate-45");
export const IconArrowRight = makeIcon(ArrowRight, "Linear");
export const IconArrowLeft = makeIcon(ArrowLeft, "Linear");
export const IconArrowUp = makeIcon(ArrowUp, "Linear");
export const IconArrowDown = makeIcon(ArrowDown, "Linear");
export const IconChevronDown = makeIcon(ArrowDown2, "Linear");
export const IconChevronUp = makeIcon(ArrowUp2, "Linear");
export const IconChevronRight = makeIcon(ArrowRight2, "Linear");
export const IconChevronLeft = makeIcon(ArrowLeft2, "Linear");

export const IconMenu = makeIcon(HamburgerMenu, "Linear");
export const IconClose = makeIcon(CloseCircle, "Linear");
export const IconHome = makeIcon(Home2, "Linear");
export const IconExternal = makeIcon(ExportSquare, "Linear");
export const IconLink = makeIcon(Link2, "Linear");
export const IconGlobal = makeIcon(Global, "Linear");

export const IconPlay = makeIcon(Play, "Bold");
export const IconVideo = makeIcon(Video, "Linear");
export const IconVideoPlay = makeIcon(VideoPlay, "Linear");
export const IconYoutube = makeIcon(Youtube, "Linear");
export const IconClock = makeIcon(Clock, "Linear");
export const IconCalendar = makeIcon(Calendar, "Linear");
export const IconSchedule = makeIcon(CalendarTick, "Linear");
export const IconMic = makeIcon(Microphone2, "Linear");
export const IconDebate = makeIcon(Messages2, "Linear");
export const IconMessage = makeIcon(Message, "Linear");
export const IconGame = makeIcon(Game, "Linear");
export const IconComedy = makeIcon(EmojiHappy, "Linear");
export const IconFlash = makeIcon(Flash, "Linear");
export const IconSmartphone = makeIcon(Mobile, "Linear");

export const IconOverview = makeIcon(Element4, "Linear");
export const IconContent = makeIcon(VideoPlay, "Linear");
export const IconShows = makeIcon(Monitor, "Linear");
export const IconInbox = makeIcon(DirectInbox, "Linear");
export const IconParticipation = makeIcon(People, "Linear");
export const IconCommunity = makeIcon(Messages2, "Linear");
export const IconAdmins = makeIcon(ShieldTick, "Linear");
export const IconRoles = makeIcon(Key, "Linear");
export const IconAlerts = makeIcon(NotificationBing, "Linear");
export const IconAnalytics = makeIcon(Chart21, "Linear");
export const IconAudit = makeIcon(DocumentText, "Linear");
export const IconSettings = makeIcon(Setting2, "Linear");

export const IconUser = makeIcon(User, "Linear");
export const IconUserManage = makeIcon(UserTick, "Linear");
export const IconUsers = makeIcon(Profile2User, "Linear");
export const IconShield = makeIcon(ShieldSecurity, "Linear");
export const IconShieldAlert = makeIcon(ShieldCross, "Linear");
export const IconLock = makeIcon(Lock, "Linear");
export const IconLogin = makeIcon(Login, "Linear");
export const IconLogout = makeIcon(Logout, "Linear");

export const IconSearch = makeIcon(SearchNormal1, "Linear");
export const IconFilter = makeIcon(Filter, "Linear");
export const IconPlus = makeIcon(Add, "Linear");
export const IconRefresh = makeIcon(Refresh2, "Linear");
export const IconEdit = makeIcon(Edit2, "Linear");
export const IconTrash = makeIcon(Trash, "Linear");
export const IconEye = makeIcon(Eye, "Linear");
export const IconCopy = makeIcon(Copy, "Linear");
export const IconArchive = makeIcon(Archive, "Linear");
export const IconDownload = makeIcon(DocumentDownload, "Linear");
export const IconGrid = makeIcon(Grid2, "Linear");
export const IconList = makeIcon(RowVertical, "Linear");
export const IconCategory = makeIcon(Category, "Linear");
export const IconClipboard = makeIcon(ClipboardText, "Linear");
export const IconNote = makeIcon(Note1, "Linear");
export const IconDatabase = makeIcon(Data2, "Linear");
export const IconFileQuestion = makeIcon(MessageQuestion, "Linear");

export const IconCheck = makeIcon(TickCircle, "Linear");
export const IconInfo = makeIcon(InfoCircle, "Linear");
export const IconWarning = makeIcon(Warning2, "Linear");
export const IconDanger = makeIcon(Danger, "Linear");

export const IconMail = makeIcon(Sms, "Linear");
export const IconMailOpen = makeIcon(SmsTracking, "Linear");
export const IconMailPlus = makeIcon(SmsNotification, "Linear");
export const IconPhone = makeIcon(Call, "Linear");
export const IconSend = makeIcon(Send2, "Linear");

export type AvenueIconComponent = React.ComponentType<
  ComponentProps<typeof IconOverview>
>;
