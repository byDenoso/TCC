import { Meta } from '../src/components/Frame';
import { OrbitMap } from '../src/journey/navigation';
export default function MapPage() {
  return (
    <>
      <Meta title="Mapa da viagem" />
      <div className="jr-page">
        <OrbitMap />
      </div>
    </>
  );
}
