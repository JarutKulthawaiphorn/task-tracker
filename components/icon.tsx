import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Columns3,
  ExternalLink,
  Eye,
  EyeOff,
  Folder,
  Grip,
  Home,
  Inbox,
  List,
  Pencil,
  Plus,
  Search,
  Send,
  Settings,
  Trash2,
  User,
  X,
  type LucideIcon,
} from 'lucide-react';

// Map our icon names to lucide-react components. Add a new line here to expose a new icon.
const ICONS: Record<string, LucideIcon> = {
  home: Home,
  check: Check,
  inbox: Inbox,
  folder: Folder,
  search: Search,
  settings: Settings,
  bell: Bell,
  plus: Plus,
  x: X,
  chevDown: ChevronDown,
  chevRight: ChevronRight,
  user: User,
  calendar: Calendar,
  list: List,
  columns: Columns3,
  arrowLeft: ArrowLeft,
  send: Send,
  edit: Pencil,
  trash: Trash2,
  external: ExternalLink,
  alert: AlertCircle,
  gridDots: Grip,
  checkSquare: CheckSquare,
  workspace: Building2,
  eye: Eye,
  eyeOff: EyeOff,
};

interface IconProps {
  name: string;
  size?: number;
  color?: string;
}

/* Renders a single icon by name from the lucide-react library */
export default function Icon({ name, size = 16, color }: IconProps) {
  const Component = ICONS[name];
  if (!Component) return null;

  return (
    <Component
      size={size}
      color={color}
      strokeWidth={1.8}
      style={{ flexShrink: 0, display: 'block' }}
    />
  );
}
