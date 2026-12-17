import Image from "next/image";
export default function StayWatermark() {
    return (<div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center">
      <Image src="/ca-hubb-design/logo-footer.png" alt="" width={90} height={70} className="h-auto w-[65px] max-w-[55%] object-contain brightness-0 invert opacity-30 sm:w-[80px]"/>
    </div>);
}
