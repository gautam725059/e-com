import { Truck, ShieldCheck, LockKeyhole, Headset } from "lucide-react";

const ITEMS = [
  { icon: Truck, title: "Easy Delivery" },
  { icon: ShieldCheck, title: "Quality Products" },
  { icon: LockKeyhole, title: "Secure Payments" },
  { icon: Headset, title: "Customer Support" },
];

export default function TrustBar() {
  return (
    <div className="trust">
      <div className="trust-g">
        {ITEMS.map(({ icon: Icon, title }) => (
          <div className="ti" key={title}>
            <Icon strokeWidth={1.5} aria-hidden />
            <div className="ti-t">{title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
