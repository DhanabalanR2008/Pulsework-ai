import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Bot, FileText, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useWorkspace } from '@/context/useWorkspace'

export function FilesPage() {
  const { documents, addDocument, deleteDocument, setSelectedDocId, isAdmin } = useWorkspace()
  const fileInputRef = useRef(null)

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const content =
        typeof reader.result === 'string' && reader.result.trim()
          ? reader.result.slice(0, 5000)
          : `Enterprise uploaded file "${file.name}" ready for semantic indexing.`
      addDocument(file, content)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Enterprise File Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload, index, and organize task-related specifications and security documentation
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.json,.csv,.pdf"
            onChange={handleFileUpload}
            className="sr-only"
            id="file-upload-input"
          />
          <Button
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="gap-1.5"
          >
            <Upload className="size-3.5" />
            Upload Document
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded bg-primary/10 text-primary">
                  <FileText className="size-3.5" />
                </div>
                <CardTitle className="text-sm truncate">{doc.name}</CardTitle>
              </div>
              <CardDescription>
                {doc.type} · {doc.size} · Linked: {doc.linkedTaskId}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="line-clamp-3 text-muted-foreground leading-relaxed">
                {doc.content}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-border text-[11px]">
                <span className="text-muted-foreground">
                  By {doc.uploadedBy} ({doc.uploadedAt})
                </span>
                <div className="flex gap-1">
                  <Link to="/ai">
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => setSelectedDocId(doc.id)}
                      className="gap-1"
                    >
                      <Bot className="size-3" />
                      Ask AI
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => deleteDocument(doc.id)}
                    title={isAdmin ? 'Delete file' : 'Admin only'}
                    className={!isAdmin ? 'opacity-40 cursor-not-allowed' : 'text-destructive'}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
