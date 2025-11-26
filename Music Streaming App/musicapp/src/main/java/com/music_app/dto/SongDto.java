package com.music_app.dto;

import com.music_app.model.Song;

public class SongDto {
    public Long id;
    public String title;
    public String album;
    public Integer durationSeconds;
    public String artistName;
    public String streamUrl; // /api/audio/{id}
    public String mimeType;

    public String coverUrl;         // song cover → /api/cover/<file>
    public String artistImageUrl;   // fallback artist image

    public static SongDto fromEntity(Song s) {
        SongDto d = new SongDto();

        // Song cover URL if present
        if (s.getCoverPath() != null && !s.getCoverPath().isEmpty()) {
            d.coverUrl = "/api/cover/" + s.getCoverPath();
        } else {
            d.coverUrl = null;
        }

        // Artist image fallback
        if (s.getArtist() != null &&
                s.getArtist().getImagePath() != null &&
                !s.getArtist().getImagePath().isEmpty()) {

            d.artistImageUrl = "/api/cover/" + s.getArtist().getImagePath();
        } else {
            d.artistImageUrl = null;
        }

        d.id = s.getId();
        d.title = s.getTitle();
        d.album = s.getAlbum();
        d.durationSeconds = s.getDurationSeconds();
        d.mimeType = s.getMimeType();
        d.artistName = s.getArtist() != null ? s.getArtist().getName() : null;
        d.streamUrl = "/api/audio/" + s.getId();

        return d;
    }
}
