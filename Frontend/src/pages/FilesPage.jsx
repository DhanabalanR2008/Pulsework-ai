import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useWorkspace } from '@/context/useWorkspace'
import { fileApiService } from '@/services/fileApiService'
import { fileUploadSchema } from '@/lib/validations'

export function FilesPage() {
  const { currentUser } = useWorkspace()
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(fileUploadSchema),
  })

  const loadFiles = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fileApiService.getAll()
      setFiles(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load files from MongoDB Atlas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFiles()
  }, [])

  const onSubmit = async (data) => {
    setError(null)
    setSuccessMsg('')
    const selectedFile = data.files?.[0]
    if (!selectedFile) return

    try {
      const uploaded = await fileApiService.upload(
        selectedFile,
        currentUser?.name || 'Workspace User',
        currentUser?.role || 'member'
      )
      setFiles((prev) => [uploaded, ...prev])
      setSuccessMsg(`"${uploaded.name}" uploaded to Cloudinary and saved in MongoDB Atlas!`)
      reset()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Cloudinary upload failed.')
    }
  }

  const handleDelete = async (file) => {
    setError(null)
    setSuccessMsg('')
    try {
      await fileApiService.remove(file._id)
      setFiles((prev) => prev.filter((f) => f._id !== file._id))
      setSuccessMsg(`"${file.name}" deleted from Cloudinary and MongoDB Atlas.`)
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete file.')
    }
  }

  const isImage = (file) =>
    file.resourceType === 'image' &&
    !(file.format || '').toLowerCase().includes('pdf') &&
    (file.mimeType || '').startsWith('image/')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            File Upload &amp; Cloud Storage (Cloudinary)
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload images, PDFs, or any documents—stored in Cloudinary and indexed in MongoDB Atlas
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadFiles}
          disabled={loading}
          className="gap-1.5"
        >
          <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload Any File to Cloudinary</CardTitle>
          <CardDescription>
            Supports images (PNG, JPG, WebP, SVG), PDFs, Word, CSV, TXT, ZIP, and more (max 15 MB)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col sm:flex-row sm:items-end gap-3"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="cloudinary-file-input">Select File</Label>
              <Input
                id="cloudinary-file-input"
                type="file"
                accept="*/*"
                aria-invalid={Boolean(errors.files)}
                {...register('files')}
              />
              {errors.files && (
                <p className="text-xs text-destructive">{errors.files.message}</p>
              )}
            </div>
            <Button type="submit" disabled={isSubmitting} className="gap-1.5">
              <Upload className="size-3.5" />
              {isSubmitting ? 'Uploading to Cloudinary...' : 'Upload File'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading files from MongoDB Atlas...</p>
      ) : files.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No files uploaded yet. Select any image, PDF, or document above to upload to Cloudinary.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {files.map((file) => (
            <Card key={file._id} className="overflow-hidden">
              {isImage(file) && (
                <div className="h-44 w-full bg-muted/40 border-b border-border overflow-hidden">
                  <img
                    src={file.url}
                    alt={file.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <CardHeader>
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded bg-primary/10 text-primary">
                    {isImage(file) ? (
                      <ImageIcon className="size-3.5" />
                    ) : (
                      <FileText className="size-3.5" />
                    )}
                  </div>
                  <CardTitle className="text-sm truncate">{file.name}</CardTitle>
                </div>
                <CardDescription>
                  {(file.format || file.resourceType || 'FILE').toUpperCase()} · {file.sizeLabel}
                  {file.vectorIndexed ? ` · Pinecone (${file.chunkCount} chunks)` : ''}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex items-center justify-between pt-2 border-t border-border text-[11px]">
                  <span className="text-muted-foreground truncate">
                    By {file.uploadedBy}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="xs" className="gap-1">
                        <ExternalLink className="size-3" />
                        Open
                      </Button>
                    </a>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleDelete(file)}
                      title="Delete from Cloudinary & Atlas"
                      className="text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
