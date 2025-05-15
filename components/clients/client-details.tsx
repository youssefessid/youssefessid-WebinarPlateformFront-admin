"use client"

import { useState, useEffect } from "react";
import { useLanguage } from "@/components/language/language-provider";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClientDialog } from "@/components/clients/client-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { getClientById, deleteClient } from "@/services/client-service";
import { getActiveSubscriptionsForClient, getClientSubscriptionHistory } from "@/services/subscription-service";
import { getUsersByClientId } from "@/services/user-service"; // Import the function to fetch users
import type { Client } from "@/types/client";
import type { Subscription } from "@/types/subscription";
import type { User } from "@/types/user"; // Import User type
import { ArrowLeft, Pencil, Trash2, Building, Globe, Calendar, ExternalLink, Info, User as UserIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ClientDetailsProps {
  id: string;
}

export function ClientDetails({ id }: ClientDetailsProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const { toast } = useToast();
  const [client, setClient] = useState<Client | null>(null);
  const [activeSubscriptions, setActiveSubscriptions] = useState<Subscription[]>([]);
  const [subscriptionHistory, setSubscriptionHistory] = useState<Subscription[]>([]);
  const [users, setUsers] = useState<User[]>([]); // New state for users
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true); // New state for loading users
  const [error, setError] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchClient();
  }, [id]);

  const fetchClient = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getClientById(id);
      setClient(data);

      fetchSubscriptionData(id);
      fetchUsers(id); // Fetch users for this client
    } catch (err) {
      console.error("Failed to fetch client:", err);
      setError("Failed to load client details. Please try again later.");
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("clients.loadError"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSubscriptionData = async (clientId: string) => {
    setIsLoadingSubscriptions(true);
    try {
      const [active, history] = await Promise.all([
        getActiveSubscriptionsForClient(clientId),
        getClientSubscriptionHistory(clientId),
      ]);
      setActiveSubscriptions(active);
      setSubscriptionHistory(history);
    } catch (err) {
      console.error("Failed to fetch subscription data:", err);
    } finally {
      setIsLoadingSubscriptions(false);
    }
  };

  const fetchUsers = async (clientId: string) => {
    setIsLoadingUsers(true);
    try {
      const usersData = await getUsersByClientId(clientId); // Fetch users by client ID
      setUsers(usersData);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: "Failed to load users for this client.",
      });
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleEdit = () => {
    setIsEditDialogOpen(true);
  };

  const handleDelete = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!client) return;

    try {
      await deleteClient(client.id.toString());
      toast({
        title: t("common.success"),
        description: t("clients.deleteSuccess"),
      });
      router.push("/admin/clients");
    } catch (err) {
      console.error("Failed to delete client:", err);
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("clients.deleteError"),
      });
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const handleClientSaved = (updatedClient: Client) => {
    setClient(updatedClient);
    setIsEditDialogOpen(false);
    toast({
      title: t("common.success"),
      description: t("common.updateSuccess"),
    });
  };

  const handleBack = () => {
    router.back();
  };

  if (isLoading) {
    return <ClientDetailsSkeleton />;
  }

  if (error || !client) {
    return (
      <Card className="border-none shadow-none bg-transparent">
        <CardContent className="flex flex-col items-center justify-center py-10">
          <div className="rounded-full bg-muted p-4 mb-4">
            <Building className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-medium mb-2">{t("clients.notFound")}</h3>
          <p className="text-muted-foreground mb-6">
            {error || t("clients.notFoundDescription")}
          </p>
          <Button onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("common.back")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const currentSubscription = activeSubscriptions.length > 0 ? activeSubscriptions[0] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={handleBack} className="h-9 w-9">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">{t("clients.details")}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleEdit}>
            <Pencil className="h-4 w-4 mr-1.5" />
            {t("common.edit")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4 mr-1.5" />
            {t("common.delete")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center mb-6">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src={client.logoUrl || "/placeholder.svg?height=96&width=96"} alt={client.name} />
                <AvatarFallback className="text-2xl">{client.name.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold">{client.name}</h2>
              {client.industry && (
                <Badge variant="secondary" className="mt-2">
                  {client.industry}
                </Badge>
              )}
            </div>

            <Separator className="my-4" />

            <div className="space-y-4">
              {client.description && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">Description</h3>
                  <p className="text-sm">{client.description}</p>
                </div>
              )}

              {client.websiteUrl && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <a
                    href={client.websiteUrl.startsWith("http") ? client.websiteUrl : `https://${client.websiteUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center"
                  >
                    {client.websiteUrl}
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm text-muted-foreground">Client ID: {client.id}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          {currentSubscription && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Current Subscription</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground mb-1">Status</span>
                    <div className="flex items-center">
                      <Badge
                        className={cn(
                          "rounded-full h-2 w-2 mr-2",
                          currentSubscription.status === "active"
                            ? "bg-green-500"
                            : currentSubscription.status === "pending"
                              ? "bg-yellow-500"
                              : "bg-red-500",
                        )}
                      />
                      <span className="font-medium capitalize">{currentSubscription.status}</span>
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground mb-1">Start Date</span>
                    <span className="font-medium">{new Date(currentSubscription.startDate).toLocaleDateString()}</span>
                  </div>

                  {currentSubscription.endDate && (
                    <div className="flex flex-col">
                      <span className="text-sm text-muted-foreground mb-1">End Date</span>
                      <span className="font-medium">{new Date(currentSubscription.endDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-2 mb-4">
              <TabsTrigger value="overview">{t("common.overview")}</TabsTrigger>
              <TabsTrigger value="subscriptions">{t("clients.SubscriptionHistory")}</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <h3 className="text-lg font-medium mb-2">{t("clients.info")}</h3>

                    
                    <div className="mt-6">
                      <h4 className="text-md font-medium mb-3"></h4>
                      {isLoadingUsers ? (
                        <div className="space-y-3">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center gap-3">
                              <Skeleton className="h-8 w-8 rounded-full" />
                              <div className="space-y-1">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-3 w-24" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : users.length > 0 ? (
<div className="space-y-3">
  {users.map((user) => (
    <div key={user.id} className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarFallback className="bg-gray-500 text-white">
          {user.firstName[0]}
          {user.lastName[0]}
        </AvatarFallback>
      </Avatar>
      <div>
        <p className="text-sm font-medium">
          {user.firstName} {user.lastName}
        </p>
        <p className="text-xs text-muted-foreground">{user.email}</p>
      </div>
    </div>
  ))}
</div>
                      ) : (
                        <p className="text-sm text-muted-foreground"> {t("clients.userlist")}</p>
                      )}
                    </div>

                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="subscriptions" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t("clients.SubscriptionHistory")}</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingSubscriptions ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-8 w-8 rounded-full" />
                            <div>
                              <Skeleton className="h-5 w-24 mb-1" />
                              <Skeleton className="h-4 w-20" />
                            </div>
                          </div>
                          <div className="text-right">
                            <Skeleton className="h-5 w-16 mb-1" />
                            <Skeleton className="h-4 w-16 rounded-full" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : subscriptionHistory.length > 0 ? (
                    <div className="space-y-4">
                      {subscriptionHistory.map((subscription) => (
                        <div
                          key={subscription.id}
                          className="flex items-center justify-between py-2 border-b last:border-0"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "p-2 rounded-full",
                                subscription.status === "active"
                                  ? "bg-green-100"
                                  : subscription.status === "pending"
                                    ? "bg-yellow-100"
                                    : "bg-red-100",
                              )}
                            >
                              <Calendar
                                className={cn(
                                  "h-4 w-4",
                                  subscription.status === "active"
                                    ? "text-green-600"
                                    : subscription.status === "pending"
                                      ? "text-yellow-600"
                                      : "text-red-600",
                                )}
                              />
                            </div>
                            <div>
                              <p className="font-medium">Plan ID: {subscription.planId}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(subscription.startDate).toLocaleDateString()}
                                {subscription.endDate && ` - ${new Date(subscription.endDate).toLocaleDateString()}`}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-xs",
                                subscription.status === "active"
                                  ? "bg-green-50"
                                  : subscription.status === "pending"
                                    ? "bg-yellow-50"
                                    : "bg-red-50",
                              )}
                            >
                              {subscription.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <Calendar className="h-10 w-10 text-muted-foreground mb-3" />
                      <h3 className="text-lg font-medium mb-1">{t("clients.NoSubscriptionHistory")}</h3>
                      <p className="text-sm text-muted-foreground max-w-md">
                        {t("clients.NoSubMessage")}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <ClientDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        client={client}
        onSave={handleClientSaved}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {client.name}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-700">
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ... (ClientDetailsSkeleton and other code remains unchanged)

function ClientDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {}
        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center mb-6">
              <Skeleton className="h-24 w-24 rounded-full mb-4" />
              <Skeleton className="h-6 w-40 mb-2" />
              <Skeleton className="h-5 w-24" />
            </div>

            <Separator className="my-4" />

            <div className="space-y-4">
              <div>
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3 mt-1" />
              </div>

              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-40" />
              </div>

              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </CardContent>
        </Card>

        {}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-5 w-24" />
                </div>

                <div className="flex flex-col">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-5 w-20" />
                </div>

                <div className="flex flex-col">
                  <Skeleton className="h-4 w-28 mb-2" />
                  <Skeleton className="h-5 w-24" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Skeleton className="h-10 w-full rounded" />

            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <div>
                          <Skeleton className="h-5 w-24 mb-1" />
                          <Skeleton className="h-4 w-20" />
                        </div>
                      </div>
                      <div className="text-right">
                        <Skeleton className="h-5 w-16 mb-1" />
                        <Skeleton className="h-4 w-16 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
