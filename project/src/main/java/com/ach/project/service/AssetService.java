package com.ach.project.service;

import com.ach.project.entities.models.Asset;
import com.ach.project.entities.repositories.AssetRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AssetService {

    private final AssetRepository assetRepository;

    public AssetService(AssetRepository assetRepository) {
        this.assetRepository = assetRepository;
    }

    public Asset createAsset(Asset asset) {
        if (assetRepository.existsBySerialNumber(asset.getSerialNumber()))
            throw new RuntimeException("Serial number already exists");
        return assetRepository.save(asset);
    }

    public Asset updateAsset(Long id, Asset data) {
        Asset existing = assetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Asset not found"));
        if (data.getName() != null) existing.setName(data.getName());
        if (data.getSerialNumber() != null) {
            if (!data.getSerialNumber().equals(existing.getSerialNumber())
                    && assetRepository.existsBySerialNumber(data.getSerialNumber()))
                throw new RuntimeException("Serial number already exists");
            existing.setSerialNumber(data.getSerialNumber());
        }
        if (data.getEmployee() != null) existing.setEmployee(data.getEmployee());
        return assetRepository.save(existing);
    }

    public void deleteAsset(Long id) {
        if (!assetRepository.existsById(id))
            throw new RuntimeException("Asset not found");
        assetRepository.deleteById(id);
    }

    public Optional<Asset> getById(Long id) {
        return assetRepository.findById(id);
    }

    public List<Asset> getAll() {
        return assetRepository.findAll();
    }

    public List<Asset> getByEmployee(Long emplId) {
        return assetRepository.findByEmployeeId(emplId);
    }

    public List<Asset> searchByName(String name) {
        return assetRepository.findByNameContainingIgnoreCase(name);
    }

    public List<Asset> searchBySerialNumber(String sn) {
        return assetRepository.findBySerialNumberContainingIgnoreCase(sn);
    }
}
