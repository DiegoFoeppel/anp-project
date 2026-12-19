import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type TogglePostosProps = {
  mode: boolean;
  setMode: (mode: boolean) => void;
};

export function TogglePostos({ mode, setMode }: TogglePostosProps) {
  return (
    <div className='flex items-center gap-2'>
      <Switch id='postos-view' checked={mode} onCheckedChange={setMode} />
      <Label htmlFor='postos-view'>Só com preço</Label>
    </div>
  );
}
