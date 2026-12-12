import { Meta } from '../src/components/Frame';
import { OrbitMap } from '../src/journey/navigation';
import { directory, type Destination } from '../src/journey/thread';
export function getStaticProps() {
  return { props: { places: directory } };
}
export default function MapPage({ places }: { places: Destination[] }) {
  return (
    <>
      <Meta title="Mapa da viagem" />
      <div className="jr-page">
        <OrbitMap places={places} />
      </div>
    </>
  );
}
