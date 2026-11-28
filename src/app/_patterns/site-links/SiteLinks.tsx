import { Link, LinkDialog } from "@/app/_components/navigation";

interface SiteLinksProps {
  className?: string;
  label: string;
  onOpenChangelog: () => void;
}

export default function SiteLinks({ className, label, onOpenChangelog }: SiteLinksProps) {
  return (
    <nav className={className} aria-label={label}>
      <Link href="mailto:rahmanhape@gmail.com?subject=Feedback%20for%20Calcsss">Send Feedback</Link>
      <LinkDialog onOpen={onOpenChangelog}>Changelog</LinkDialog>
      <Link href="https://paypal.me/rahmanhape" target="_blank">
        Support This
      </Link>
    </nav>
  );
}
