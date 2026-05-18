import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { useDeliveryById } from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Upload, Camera, CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { uploadProofOfDelivery } from "@/services/deliveryService";
import { useQueryClient } from "@tanstack/react-query";

export default function ProofUploadPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: delivery, isLoading } = useDeliveryById(id);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="space-y-6">
        <PageHeader title="Delivery Not Found" />
        <Button variant="outline" onClick={() => navigate("/driver/deliveries")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
      </div>
    );
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 5MB.", variant: "destructive" });
      return;
    }
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({ title: "No file selected", description: "Please select a photo first.", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      await uploadProofOfDelivery(delivery.id, selectedFile);
      queryClient.invalidateQueries({ queryKey: ["deliveries"] });
      toast({ title: "Proof uploaded", description: "Proof of delivery has been saved." });
      navigate(`/driver/deliveries/${delivery.id}`);
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message || "Something went wrong.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(`/driver/deliveries/${delivery.id}`)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <PageHeader title={`Proof of Delivery #${delivery.id.slice(0, 8)}`} description="Upload photo proof of delivery." />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Upload Proof</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileSelect}
          />

          {preview ? (
            <div className="relative rounded-lg border overflow-hidden">
              <img src={preview} alt="Preview" className="w-full max-h-64 object-contain bg-muted" />
              <button
                onClick={() => { setSelectedFile(null); setPreview(null); }}
                className="absolute top-2 right-2 rounded-full bg-background/80 p-1 text-xs hover:bg-background"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 p-8 text-center hover:border-primary/50 transition-colors"
            >
              <Camera className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground mb-1">Take a photo or select a file</p>
              <p className="text-xs text-muted-foreground">JPG, PNG, WebP up to 5MB</p>
            </button>
          )}

          {delivery.proofImageUrl && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span>Proof already uploaded</span>
            </div>
          )}

          <div className="flex gap-3">
            <Button className="flex-1" onClick={handleUpload} disabled={!selectedFile || uploading}>
              {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              {uploading ? "Uploading…" : "Upload"}
            </Button>
            <Button variant="outline" onClick={() => navigate(`/driver/deliveries/${delivery.id}`)}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
