package com.ach.project.entities.repositories;

import com.ach.project.entities.models.Asset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssetRepository extends JpaRepository<Asset, Long> {

    List<Asset> findByEmployeeId(Long emplId);

    boolean existsBySerialNumber(String serialNumber);

    List<Asset> findByNameContainingIgnoreCase(String name);

    List<Asset> findBySerialNumberContainingIgnoreCase(String serialNumber);

    long countByEmployeeId(Long emplId);
}
