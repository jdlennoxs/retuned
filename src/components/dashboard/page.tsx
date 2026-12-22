import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import TopArtistSection from "./top-artist-card";

const Dashboard = () => {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Artist Overview</TabsTrigger>
          <TabsTrigger value="analytics" disabled>
            Liked Songs
          </TabsTrigger>
          <TabsTrigger value="last30">Last 30 days</TabsTrigger>
          <TabsTrigger value="notifications" disabled>
            All Time
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <TopArtistSection timeRange="long" />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;
