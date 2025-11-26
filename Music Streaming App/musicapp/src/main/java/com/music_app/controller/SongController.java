package com.music_app.controller;

import com.music_app.dto.SongDto;
import com.music_app.model.Artist;
import com.music_app.model.LikeEntity;
import com.music_app.model.Song;
import com.music_app.repository.ArtistRepository;
import com.music_app.repository.LikeRepository;
import com.music_app.repository.SongRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/songs")
public class SongController {

    private final SongRepository songRepository;
    private final LikeRepository likeRepository;
    private final ArtistRepository artistRepository;

    @Value("${app.media.base-path}")
    private String mediaBasePath;

    public SongController(SongRepository songRepository, LikeRepository likeRepository, ArtistRepository artistRepository) {
        this.songRepository = songRepository;
        this.likeRepository = likeRepository;
        this.artistRepository = artistRepository;
    }
    @GetMapping("/search")
    public List<SongDto> search(@RequestParam("q") String q) {
        String pattern = "%" + q.toLowerCase() + "%";
        // Simple JPA query can be created in SongRepository or do in memory:
        return songRepository.findAll().stream()
                .filter(s -> (s.getTitle() != null && s.getTitle().toLowerCase().contains(q.toLowerCase())) ||
                        (s.getArtist() != null && s.getArtist().getName() != null && s.getArtist().getName().toLowerCase().contains(q.toLowerCase())))
                .map(SongDto::fromEntity).toList();
    }


    @GetMapping
    public List<SongDto> list() {
        return songRepository.findAll().stream().map(SongDto::fromEntity).collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public SongDto getOne(@PathVariable Long id) {
        Song s = songRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return SongDto.fromEntity(s);
    }

    /**
     * Toggle like for demo purposes. Replace with real auth later.
     * Provide header: X-User-Id: <userId>
     */
    @PostMapping("/{id}/like")
    public Map<String, Object> toggleLike(@PathVariable Long id, @RequestHeader("X-User-Id") Long userId) {
        if (!songRepository.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        var existing = likeRepository.findByUserIdAndSongId(userId, id);
        boolean liked;
        if (existing.isPresent()) {
            likeRepository.delete(existing.get());
            liked = false;
        } else {
            LikeEntity l = new LikeEntity();
            l.setUserId(userId);
            l.setSongId(id);
            likeRepository.save(l);
            liked = true;
        }
        return Map.of("liked", liked);
    }

    /**
     * Upload endpoint: saves file to app.media.base-path and creates a Song row.
     * Fields: file (multipart), title, optional artistId
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public SongDto upload(@RequestParam("file") MultipartFile file,
                          @RequestParam("title") String title,
                          @RequestParam(value = "artistId", required = false) Long artistId) {

        if (file.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Empty file");

        try {
            // create media base if missing
            Path base = Paths.get(mediaBasePath);
            if (!Files.exists(base)) Files.createDirectories(base);

            String original = file.getOriginalFilename();
            String ext = original != null && original.contains(".") ? original.substring(original.lastIndexOf('.')) : ".mp3";
            String savedName = java.util.UUID.randomUUID().toString() + ext;
            Path target = base.resolve(savedName);

            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            Song s = new Song();
            s.setTitle(title);
            s.setFilePath(savedName); // relative name
            s.setMimeType(file.getContentType());
            if (artistId != null && artistRepository.existsById(artistId)) {
                Artist a = artistRepository.findById(artistId).get();
                s.setArtist(a);
            }
            songRepository.save(s);
            return SongDto.fromEntity(s);

        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save file", e);
        }
    }

}
