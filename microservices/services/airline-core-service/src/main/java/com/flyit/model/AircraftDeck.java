package com.flyit.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AircraftDeck {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name; // e.g., "Main Deck", "Upper Deck"
    private Integer level; // e.g., 1 for Main, 2 for Upper

    // The Back Reference stops Jackson from infinitely serializing back to the Aircraft
    @JsonBackReference
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "aircraft_id", nullable = false)
    private Aircraft aircraft;

    // We haven't created AircraftCabin yet, but you can add this list now!
    // The Managed Reference tells Jackson to serialize the cabins downwards.
    @JsonManagedReference
    @OneToMany(mappedBy = "deck", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AircraftCabin> cabins;
}