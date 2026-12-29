import type { FunctionalComponent } from "preact";

export const BrandLogo: FunctionalComponent<{ class?: string }> = ({ class: className = "ph-brand-logo" }) => (
  <span class={className}>
    <img
      class="ph-brand-logo-light"
      src="/preacthub-logo-hell.svg"
      alt=""
      width="706"
      height="190"
      decoding="async"
    />
    <img
      class="ph-brand-logo-dark"
      src="/preacthub-logo-dunkel.svg"
      alt=""
      width="706"
      height="190"
      decoding="async"
    />
  </span>
);
