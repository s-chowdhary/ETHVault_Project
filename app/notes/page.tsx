"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Edit2, Plus, X } from "lucide-react"

const API_BASE_URL = "http://localhost:4001/api"

interface Note {
  id: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [formData, setFormData] = useState({ title: "", content: "" })

  // Fetch all notes
  const fetchNotes = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/notes`)
      const data = await response.json()
      if (data.success) {
        setNotes(data.notes || [])
        console.log("Notes fetched:", data.notes)
      } else {
        setError("Failed to fetch notes")
      }
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : "Unknown error"}`)
      console.error("Error fetching notes:", err)
    } finally {
      setLoading(false)
    }
  }

  // Create a new note
  const createNote = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Title and content are required")
      return
    }

    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })
      const data = await response.json()
      if (data.success) {
        console.log("Note created:", data.note)
        setFormData({ title: "", content: "" })
        setShowForm(false)
        fetchNotes()
      } else {
        setError(data.message || "Failed to create note")
      }
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : "Unknown error"}`)
      console.error("Error creating note:", err)
    } finally {
      setLoading(false)
    }
  }

  // Update a note
  const updateNote = async () => {
    if (!editingNote || !formData.title.trim() || !formData.content.trim()) {
      setError("Title and content are required")
      return
    }

    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/notes/${editingNote.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })
      const data = await response.json()
      if (data.success) {
        console.log("Note updated:", data.note)
        setFormData({ title: "", content: "" })
        setEditingNote(null)
        fetchNotes()
      } else {
        setError(data.message || "Failed to update note")
      }
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : "Unknown error"}`)
      console.error("Error updating note:", err)
    } finally {
      setLoading(false)
    }
  }

  // Delete a note
  const deleteNote = async (id: number) => {
    if (!confirm("Are you sure you want to delete this note?")) {
      return
    }

    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
        method: "DELETE",
      })
      const data = await response.json()
      if (data.success) {
        console.log("Note deleted:", data.note)
        fetchNotes()
      } else {
        setError(data.message || "Failed to delete note")
      }
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : "Unknown error"}`)
      console.error("Error deleting note:", err)
    } finally {
      setLoading(false)
    }
  }

  // Start editing a note
  const startEdit = (note: Note) => {
    setEditingNote(note)
    setFormData({ title: note.title, content: note.content })
    setShowForm(true)
  }

  // Cancel form
  const cancelForm = () => {
    setFormData({ title: "", content: "" })
    setEditingNote(null)
    setShowForm(false)
  }

  // Load notes on mount
  useEffect(() => {
    fetchNotes()
  }, [])

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Notes App</h1>
        <p className="text-muted-foreground">Manage your notes with CRUD operations</p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-destructive/10 text-destructive rounded-md">
          {error}
        </div>
      )}

      <div className="mb-6">
        {!showForm ? (
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Create New Note
          </Button>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>{editingNote ? "Edit Note" : "Create New Note"}</CardTitle>
              <CardDescription>
                {editingNote ? "Update your note below" : "Fill in the details to create a new note"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Title</label>
                <Input
                  placeholder="Enter note title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Content</label>
                <Textarea
                  placeholder="Enter note content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={5}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={editingNote ? updateNote : createNote}
                  disabled={loading}
                >
                  {editingNote ? "Update Note" : "Create Note"}
                </Button>
                <Button variant="outline" onClick={cancelForm}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {loading && !notes.length && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading notes...</p>
        </div>
      )}

      {!loading && notes.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">No notes yet. Create your first note!</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {notes.map((note) => (
          <Card key={note.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle>{note.title}</CardTitle>
                  <CardDescription>
                    Created: {new Date(note.createdAt).toLocaleString()}
                    {note.updatedAt !== note.createdAt && note.updatedAt && (
                      <span className="ml-2">
                        • Updated: {new Date(note.updatedAt).toLocaleString()}
                      </span>
                    )}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => startEdit(note)}
                    disabled={loading}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteNote(note.id)}
                    disabled={loading}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{note.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 p-4 bg-muted rounded-md">
        <h3 className="font-semibold mb-2">API Endpoints:</h3>
        <ul className="text-sm space-y-1 text-muted-foreground">
          <li>POST /api/notes - Create a new note</li>
          <li>GET /api/notes - Get all notes</li>
          <li>GET /api/notes/:id - Get a specific note</li>
          <li>PUT /api/notes/:id - Update a note</li>
          <li>DELETE /api/notes/:id - Delete a note</li>
        </ul>
      </div>
    </div>
  )
}

