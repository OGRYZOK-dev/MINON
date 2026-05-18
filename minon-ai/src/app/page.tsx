import { MainLayout } from "@/components/layout/MainLayout";
import { ModelSelection } from "@/components/models/ModelSelection";

export default function Home() {
  return (
    <MainLayout>
      <div className="container mx-auto p-6 max-w-5xl h-full flex flex-col">
        <ModelSelection />
      </div>
    </MainLayout>
  );
}
