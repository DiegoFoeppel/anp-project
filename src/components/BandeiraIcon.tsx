import { FuelIcon } from "lucide-react";
import { logoDaBandeira } from "@/helpers/bandeiras";

type BandeiraIconProps = {
  distribuidora?: string | null;
};

const BandeiraIcon = ({ distribuidora }: BandeiraIconProps) => {
  const logo = logoDaBandeira(distribuidora);

  if (logo) {
    return (
      <img
        src={logo}
        alt={`Bandeira ${distribuidora}`}
        className='size-4.5 rounded-full object-cover'
      />
    );
  }

  return <FuelIcon size={18} />;
};

export default BandeiraIcon;
